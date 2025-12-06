import { useEffect, useState } from 'react';

const ChatPanel = ({ character, conversation, onSend, aiLoading, onOptionSelect }) => {
  const [message, setMessage] = useState('');

  useEffect(() => {
    setMessage('');
  }, [character]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    onSend(message.trim());
    setMessage('');
  };

  if (!character) {
    return (
      <div className="card chat-panel placeholder">
        <p className="muted">Select a character to begin a tale.</p>
      </div>
    );
  }

  const latestOptions = [...conversation]
    .reverse()
    .find((entry) => entry.role === 'dm' && entry.options && entry.options.length)?.options;

  return (
    <div className="card chat-panel">
      <header className="chat-header">
        <div>
          <p className="eyebrow">Dungeon Master</p>
          <h3>{character.name}'s journey</h3>
          <p className="subtitle">{character.campaignTopic}</p>
        </div>
      </header>
      <div className="chat-feed">
        {conversation.length === 0 && <p className="muted">Open with a greeting to set the scene.</p>}
        {conversation.map((entry, idx) => (
          <div key={idx} className={`bubble ${entry.role}`}>
            {entry.narration && <p className="narration">{entry.narration}</p>}
            <p>{entry.text}</p>
          </div>
        ))}
        {aiLoading && <p className="muted">The DM is thinking...</p>}
      </div>
      {latestOptions && (
        <div className="options-row">
          {latestOptions.map((opt, i) => (
            <button key={i} className="ghost" onClick={() => onOptionSelect(opt.action)} disabled={aiLoading}>
              {opt.label}
            </button>
          ))}
        </div>
      )}
      <form className="chat-input" onSubmit={handleSubmit}>
        <input
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Describe your next move..."
        />
        <button className="btn" type="submit" disabled={aiLoading}>
          {aiLoading ? 'Conjuring...' : 'Send'}
        </button>
      </form>
    </div>
  );
};

export default ChatPanel;
