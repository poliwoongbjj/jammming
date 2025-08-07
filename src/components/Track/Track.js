import React, { useState, useRef } from 'react';
import styles from './Track.module.css';

const Track = ({ track, onAdd, onRemove, isRemoval, isInPlaylist }) => {
  const [isRemoving, setIsRemoving] = useState(false);
  const removeTimeoutRef = useRef(null);

  const addTrack = () => {
    onAdd(track);
  };

  const removeTrack = () => {
    onRemove(track);
  };

  const handleRemoveClick = () => {
    if (isRemoving) {
      // Second click - actually remove
      clearTimeout(removeTimeoutRef.current);
      setIsRemoving(false);
      removeTrack();
    } else {
      // First click - show confirmation state
      setIsRemoving(true);
      removeTimeoutRef.current = setTimeout(() => {
        setIsRemoving(false);
      }, 3000); // Reset after 3 seconds
    }
  };

  const renderAction = () => {
    if (isRemoval) {
      return (
        <button 
          className={`${styles.TrackAction} ${styles.TrackActionRemove} ${isRemoving ? styles.TrackActionRemoving : ''}`} 
          onClick={handleRemoveClick}
          title={isRemoving ? "Click again to confirm removal" : "Remove from playlist"}
        >
          {isRemoving ? '?' : '-'}
        </button>
      );
    }
    if (isInPlaylist) {
      return (
        <button 
          className={`${styles.TrackAction} ${styles.TrackActionAdded}`} 
          disabled
          title="Already in playlist"
        >
          ✓
        </button>
      );
    }
    return (
      <button 
        className={styles.TrackAction} 
        onClick={addTrack}
        title="Add to playlist"
      >
        +
      </button>
    );
  };

  return (
    <div className={styles.Track}>
      <div className={styles.TrackInformation}>
        <h3>{track.name}</h3>
        <p>{track.artist} | {track.album}</p>
      </div>
      {renderAction()}
    </div>
  );
};

export default Track;