import React, { useState, useRef } from 'react';
import Tracklist from '../Tracklist/Tracklist';
import styles from './Playlist.module.css';

const Playlist = ({ playlistName, playlistTracks, onRemove, onNameChange, onSave }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [inputValue, setInputValue] = useState(playlistName);
  const [isSaving, setIsSaving] = useState(false);
  const inputRef = useRef(null);

  const handleNameChange = (event) => {
    const newValue = event.target.value;
    setInputValue(newValue);
    onNameChange(newValue);
  };

  const handleFocus = () => {
    setIsEditing(true);
  };

  const handleBlur = () => {
    setIsEditing(false);
    // Trim whitespace and update if different
    const trimmedValue = inputValue.trim();
    if (trimmedValue !== inputValue) {
      setInputValue(trimmedValue);
      onNameChange(trimmedValue);
    }
    // If empty, restore default
    if (!trimmedValue) {
      const defaultName = 'New Playlist';
      setInputValue(defaultName);
      onNameChange(defaultName);
    }
  };

  const handleKeyPress = (event) => {
    if (event.key === 'Enter') {
      inputRef.current.blur(); // Trigger handleBlur
    }
    if (event.key === 'Escape') {
      // Reset to original value and blur
      setInputValue(playlistName);
      onNameChange(playlistName);
      inputRef.current.blur();
    }
  };

  // Update local input value when prop changes (e.g., after save)
  React.useEffect(() => {
    setInputValue(playlistName);
  }, [playlistName]);

  const handleSave = async () => {
    if (playlistTracks.length === 0) {
      alert('Please add some tracks to your playlist before saving.');
      return;
    }
    
    setIsSaving(true);
    try {
      await onSave();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className={styles.Playlist}>
      <div className={styles.PlaylistNameContainer}>
        <input 
          ref={inputRef}
          onChange={handleNameChange} 
          onFocus={handleFocus}
          onBlur={handleBlur}
          onKeyDown={handleKeyPress}
          value={inputValue}
          placeholder="Enter playlist name"
          className={`${styles.PlaylistNameInput} ${isEditing ? styles.PlaylistNameEditing : ''}`}
          maxLength={50}
        />
        <div className={styles.PlaylistNameHint}>
          {isEditing && (
            <span className={styles.EditingHint}>
              Press Enter to save, Escape to cancel
            </span>
          )}
        </div>
      </div>
      <Tracklist tracks={playlistTracks} onRemove={onRemove} isRemoval={true} />
      <button 
        className={`${styles.PlaylistSave} ${isSaving ? styles.PlaylistSaving : ''}`} 
        onClick={handleSave}
        disabled={playlistTracks.length === 0 || isSaving}
      >
        {isSaving ? 'SAVING...' : 'SAVE TO SPOTIFY'}
      </button>
    </div>
  );
};

export default Playlist;