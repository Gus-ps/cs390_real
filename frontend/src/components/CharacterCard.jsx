const CharacterCard = ({ character, onSelect, onEdit, onDelete, selected }) => {
  return (
    <div className={`card character-card${selected ? ' selected' : ''}`}>
      <div className="card-top">
        <div>
          <p className="eyebrow">{character.race}</p>
          <h3>{character.name}</h3>
          <p className="subtitle">{character.className}</p>
        </div>
        <div className="pill">{character.campaignTopic}</div>
      </div>
      {character.backstory && <p className="muted">{character.backstory}</p>}
      <div className="card-actions">
        <button className="alt-link" onClick={() => onSelect(character._id)}>
          Enter story
        </button>
        <div className="action-group">
          <button className="ghost" onClick={() => onEdit(character)}>
            Edit
          </button>
          <button className="ghost danger" onClick={() => onDelete(character._id)}>
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

export default CharacterCard;
