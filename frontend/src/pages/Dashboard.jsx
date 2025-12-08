import { useEffect, useMemo, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import CharacterModal from '../components/CharacterModal';
import CharacterSidebar from '../components/CharacterSidebar';
import ChatPanel from '../components/ChatPanel';
import { characterApi, chatApi } from '../api/characters';

const Dashboard = () => {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const [characters, setCharacters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [editing, setEditing] = useState(null);
  const [conversation, setConversation] = useState([]);
  const [error, setError] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const selectedCharacter = useMemo(
    () => characters.find((c) => c._id === selectedId) || null,
    [characters, selectedId]
  );

  // Load characters on mount
  useEffect(() => {
    const fetchCharacters = async () => {
      try {
        const { characters: data } = await characterApi.list(token);
        setCharacters(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCharacters();
  }, [token]);

  // Load chat history when selecting a character
  const loadChatHistory = useCallback(async (characterId) => {
    if (!characterId) return;
    
    setLoadingHistory(true);
    try {
      const { messages } = await chatApi.getHistory(characterId, token);
      setConversation(messages || []);
    } catch (err) {
      console.error('Failed to load chat history:', err);
      setConversation([]);
    } finally {
      setLoadingHistory(false);
    }
  }, [token]);

  // Load history when character selection changes
  useEffect(() => {
    if (selectedId) {
      loadChatHistory(selectedId);
    }
  }, [selectedId, loadChatHistory]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleCreateOrUpdate = async (payload) => {
    setError(null);
    setSubmitting(true);
    try {
      if (editing) {
        const { character } = await characterApi.update(editing._id, payload, token);
        setCharacters((prev) => prev.map((c) => (c._id === character._id ? character : c)));
        setEditing(null);
        setSelectedId(character._id);
      } else {
        const { character } = await characterApi.create(payload, token);
        setCharacters((prev) => [character, ...prev]);
        setSelectedId(character._id);
        setConversation([]);
      }
      setModalOpen(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this character? This will also delete all chat history.')) return;
    try {
      await characterApi.remove(id, token);
      setCharacters((prev) => prev.filter((c) => c._id !== id));
      if (selectedId === id) {
        setSelectedId(null);
        setConversation([]);
      }
      if (editing?._id === id) {
        setEditing(null);
        setModalOpen(false);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSelect = (id) => {
    if (id !== selectedId) {
      setSelectedId(id);
      setEditing(null);
    }
  };

  const handleEdit = (character) => {
    setEditing(character);
    setModalOpen(true);
  };

  const handleCreateNew = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditing(null);
  };

  const handleClearHistory = async () => {
    if (!selectedId) return;
    if (!window.confirm('Clear all chat history for this character?')) return;
    
    try {
      await chatApi.clearHistory(selectedId, token);
      setConversation([]);
    } catch (err) {
      setError(err.message);
    }
  };

  const sendToDungeonMaster = async (message) => {
    if (!selectedCharacter) return;
    
    // Add user message immediately for better UX
    setConversation((prev) => [
      ...prev,
      { role: 'user', text: message }
    ]);
    
    setAiLoading(true);
    setError(null);
    try {
      const { dmMessage } = await chatApi.sendMessage(
        selectedCharacter._id,
        message,
        token
      );
      setConversation((prev) => [
        ...prev,
        { 
          role: 'dm', 
          text: dmMessage.text, 
          narration: dmMessage.narration, 
          options: dmMessage.options || [] 
        }
      ]);
    } catch (err) {
      setError(err.message);
      // Remove the user message if there was an error
      setConversation((prev) => prev.slice(0, -1));
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="dashboard-layout">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-brand">
          <h1>Mythic Ledger</h1>
        </div>
        <div className="header-user">
          <span className="user-greeting">Welcome, {user?.name}</span>
          <button className="ghost btn-small" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      {/* Error Banner */}
      {error && (
        <div className="error-banner">
          <span>{error}</span>
          <button onClick={() => setError(null)}>✕</button>
        </div>
      )}

      {/* Main Content */}
      <div className="dashboard-content">
        {/* Character Sidebar */}
        <CharacterSidebar
          characters={characters}
          selectedId={selectedId}
          onSelect={handleSelect}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onCreateNew={handleCreateNew}
          loading={loading}
        />

        {/* Chat Area */}
        <main className="dashboard-main">
          {loadingHistory ? (
            <div className="chat-container">
              <div className="chat-empty-state">
                <p className="muted">Loading chat history...</p>
              </div>
            </div>
          ) : (
            <ChatPanel
              character={selectedCharacter}
              conversation={conversation}
              onSend={sendToDungeonMaster}
              aiLoading={aiLoading}
              onOptionSelect={sendToDungeonMaster}
              onClearHistory={handleClearHistory}
            />
          )}
        </main>
      </div>

      {/* Character Modal */}
      <CharacterModal
        isOpen={modalOpen}
        onClose={handleCloseModal}
        onSubmit={handleCreateOrUpdate}
        submitting={submitting}
        initialData={editing}
      />
    </div>
  );
};

export default Dashboard;
