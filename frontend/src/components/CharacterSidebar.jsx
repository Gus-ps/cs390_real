const CharacterSidebar = ({ 
  characters, 
  selectedId, 
  onSelect, 
  onEdit, 
  onDelete, 
  onCreateNew,
  loading 
}) => {
  return (
    <aside className="character-sidebar">
      <div className="sidebar-header">
        <h2>Characters</h2>
        <button className="btn btn-small" onClick={onCreateNew}>
          + New
        </button>
      </div>
      
      <div className="sidebar-list">
        {loading && <p className="muted">Loading...</p>}
        
        {!loading && characters.length === 0 && (
          <p className="muted sidebar-empty">No characters yet. Create one to begin your adventure!</p>
        )}
        
        {characters.map((character) => (
          <div
            key={character._id}
            className={`sidebar-item ${selectedId === character._id ? 'active' : ''}`}
            onClick={() => onSelect(character._id)}
          >
            <div className="sidebar-item-avatar">
              {character.name.charAt(0).toUpperCase()}
            </div>
            <div className="sidebar-item-info">
              <span className="sidebar-item-name">{character.name}</span>
              <span className="sidebar-item-meta">
                {character.race} {character.className}
              </span>
            </div>
            <div className="sidebar-item-actions">
              <button 
                className="sidebar-action-btn"
                onClick={(e) => { e.stopPropagation(); onEdit(character); }}
                title="Edit character"
              >
                ✎
              </button>
              <button 
                className="sidebar-action-btn danger"
                onClick={(e) => { e.stopPropagation(); onDelete(character._id); }}
                title="Delete character"
              >
                ✕
              </button>
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
};

export default CharacterSidebar;
