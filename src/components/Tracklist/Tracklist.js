import React from 'react';
import Track from '../Track/Track';
import styles from './Tracklist.module.css';

const Tracklist = ({ tracks, onAdd, onRemove, isRemoval, playlistTracks = [] }) => {
  return (
    <div className={styles.TrackList}>
      {tracks.map(track => {
        const isInPlaylist = playlistTracks.some(playlistTrack => playlistTrack.id === track.id);
        return (
          <Track
            track={track}
            key={track.id}
            onAdd={onAdd}
            onRemove={onRemove}
            isRemoval={isRemoval}
            isInPlaylist={isInPlaylist && !isRemoval}
          />
        );
      })}
    </div>
  );
};

export default Tracklist;