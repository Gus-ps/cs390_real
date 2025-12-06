import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import CharacterForm from '../components/CharacterForm';
import CharacterCard from '../components/CharacterCard';
import ChatPanel from '../components/ChatPanel';
import { characterApi } from '../api/characters';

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

  const selectedCharacter = useMemo(
    () => characters.find((c) => c._id === selectedId) || null,
    [characters, selectedId]
  );

  useEffect(() => {
    const fetchCharacters = async () => {
      try {
        const { characters: data } = await characterApi.list(token);
        setCharacters(data);
        if (data.length && !selectedId) {
          setSelectedId(data[0]._id);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCharacters();
  }, [token]);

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
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this character?')) return;
    try {
      await characterApi.remove(id, token);
      setCharacters((prev) => prev.filter((c) => c._id !== id));
      if (selectedId === id) {
        setSelectedId(null);
        setConversation([]);
      }
      if (editing?._id === id) setEditing(null);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSelect = (id) => {
    setSelectedId(id);
    setConversation([]);
    setEditing(null);
  };

  const toHistory = (entries) =>
    entries.map((entry) => ({
      role: entry.role === 'user' ? 'user' : 'dm',
      message: entry.narration ? `${entry.narration}\n${entry.text}` : entry.text
    }));

  const sendToDungeonMaster = async (message) => {
    if (!selectedCharacter) return;
    setAiLoading(true);
    setError(null);
    try {
      const { ai } = await characterApi.chat(
        selectedCharacter._id,
        { message, history: toHistory(conversation) },
        token
      );
      setConversation((prev) => [
        ...prev,
        { role: 'user', text: message },
        { role: 'dm', text: ai.reply, narration: ai.narration, options: ai.options || [] }
      ]);
    } catch (err) {
      setError(err.message);
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="page-shell">
      <div className="crest" aria-hidden />
      <div className="panel">
        <header className="panel-header">
          <div>
            <p className="eyebrow">Mythic Ledger</p>
            <h1>Welcome, {user?.name}</h1>
            <p className="subtitle">Forge characters and let the Dungeon Master weave the tale.</p>
          </div>
          <button className="alt-link" onClick={handleLogout}>
            Logout
          </button>
        </header>

        {error && <div className="banner error">{error}</div>}

        <section className="grid two">
          <div>
            <div className="section-head">
              <h2>{editing ? 'Edit character' : 'New character'}</h2>
              {editing && (
                <button className="ghost" onClick={() => setEditing(null)}>
                  Cancel edit
                </button>
              )}
            </div>
            <CharacterForm
              initialData={editing || undefined}
              onSubmit={handleCreateOrUpdate}
              submitting={submitting}
              submitLabel={editing ? 'Save changes' : 'Create character'}
            />
          </div>

          <div className="stack">
            <div className="section-head">
              <h2>Your roster</h2>
              {loading && <p className="muted">Loading...</p>}
            </div>
            <div className="list">
              {characters.length === 0 && !loading && (
                <p className="muted">No characters yet. Forge one to begin.</p>
              )}
              {characters.map((c) => (
                <CharacterCard
                  key={c._id}
                  character={c}
                  onSelect={handleSelect}
                  onEdit={setEditing}
                  onDelete={handleDelete}
                  selected={selectedId === c._id}
                />
              ))}
            </div>
          </div>
        </section>

        <section>
          <ChatPanel
            character={selectedCharacter}
            conversation={conversation}
            onSend={sendToDungeonMaster}
            aiLoading={aiLoading}
            onOptionSelect={sendToDungeonMaster}
          />
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
