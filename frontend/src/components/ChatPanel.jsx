import { useEffect, useRef, useState } from 'react';

const ChatPanel = ({ character, conversation, onSend, aiLoading, onOptionSelect, onClearHistory }) => {
  const [message, setMessage] = useState('');
  const feedRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    setMessage('');
    inputRef.current?.focus();
  }, [character]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (feedRef.current) {
      feedRef.current.scrollTop = feedRef.current.scrollHeight;
    }
  }, [conversation, aiLoading]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!message.trim() || aiLoading) return;
    onSend(message.trim());
    setMessage('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  if (!character) {
    return (
      <div className="chat-container">
        <div className="chat-empty-state">
          <div className="empty-icon">⚔️</div>
          <h3>Select a Character</h3>
          <p>Choose a character from the sidebar to begin your adventure, or create a new one.</p>
        </div>
      </div>
    );
  }

  const latestOptions = [...conversation]
    .reverse()
    .find((entry) => entry.role === 'dm' && entry.options && entry.options.length)?.options;

  return (
    <div className="chat-container">
      <header className="chat-header">
        <div className="chat-header-info">
          <div className="chat-avatar">
            {character.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h3>{character.name}</h3>
            <p className="chat-subtitle">
              {character.race} {character.className} · {character.campaignTopic}
            </p>
          </div>
        </div>
        <div className="chat-header-actions">
          {conversation.length > 0 && (
            <button 
              className="ghost btn-small" 
              onClick={onClearHistory}
              title="Clear chat history"
            >
              Clear History
            </button>
          )}
        </div>
      </header>

      <div className="chat-feed" ref={feedRef}>
        {conversation.length === 0 && (
          <div className="chat-welcome">
            <p>Welcome, adventurer! Send a message to begin your tale with the Dungeon Master.</p>
          </div>
        )}
        
        {conversation.map((entry, idx) => (
          <div key={idx} className={`chat-message ${entry.role}`}>
            <div className="message-avatar">
              {entry.role === 'user' ? '🧙' : '🐉'}
            </div>
            <div className="message-content">
              <span className="message-sender">
                {entry.role === 'user' ? character.name : 'Dungeon Master'}
              </span>
              {entry.narration && (
                <p className="message-narration">{entry.narration}</p>
              )}
              <p className="message-text">{entry.text}</p>
            </div>
          </div>
        ))}
        
        {aiLoading && (
          <div className="chat-message dm">
            <div className="message-avatar">🐉</div>
            <div className="message-content">
              <span className="message-sender">Dungeon Master</span>
              <div className="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        )}
      </div>

      {latestOptions && latestOptions.length > 0 && (
        <div className="chat-options">
          {latestOptions.map((opt, i) => {
            // Handle both object format {label, action} and string format
            const label = typeof opt === 'string' ? opt : opt.label;
            const action = typeof opt === 'string' ? opt : (opt.action || opt.label);
            return (
              <button 
                key={i} 
                className="option-btn" 
                onClick={() => onOptionSelect(action)} 
                disabled={aiLoading}
              >
                {label}
              </button>
            );
          })}
        </div>
      )}

      <form className="chat-input-container" onSubmit={handleSubmit}>
        <input
          ref={inputRef}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Describe your action..."
          disabled={aiLoading}
          className="chat-input"
        />
        <button 
          className="chat-send-btn" 
          type="submit" 
          disabled={aiLoading || !message.trim()}
        >
          {aiLoading ? (
            <span className="send-loading">...</span>
          ) : (
            <span>Send</span>
          )}
        </button>
      </form>
    </div>
  );
};

export default ChatPanel;

