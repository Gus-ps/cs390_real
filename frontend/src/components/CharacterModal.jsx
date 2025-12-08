import { useEffect, useRef, useState } from 'react';
import CharacterForm from './CharacterForm';

const CharacterModal = ({ isOpen, onClose, onSubmit, submitting, initialData }) => {
  const overlayRef = useRef(null);
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && isOpen) {
        handleClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      onClose();
    }, 200);
  };

  const handleOverlayClick = (e) => {
    if (e.target === overlayRef.current) {
      handleClose();
    }
  };

  const handleSubmit = async (data) => {
    await onSubmit(data);
    handleClose();
  };

  if (!isOpen) return null;

  return (
    <div 
      ref={overlayRef}
      className={`modal-overlay ${isClosing ? 'closing' : ''}`}
      onClick={handleOverlayClick}
    >
      <div className={`modal-content ${isClosing ? 'closing' : ''}`}>
        <div className="modal-header">
          <h2>{initialData ? 'Edit Character' : 'Create New Character'}</h2>
          <button className="modal-close" onClick={handleClose} aria-label="Close modal">
            ✕
          </button>
        </div>
        <CharacterForm
          initialData={initialData}
          onSubmit={handleSubmit}
          submitting={submitting}
          submitLabel={initialData ? 'Save Changes' : 'Create Character'}
        />
      </div>
    </div>
  );
};

export default CharacterModal;
