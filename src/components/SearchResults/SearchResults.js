import React from 'react';
import Tracklist from '../Tracklist/Tracklist';
import styles from './SearchResults.module.css';

const SearchResults = ({ searchResults, onAdd, playlistTracks }) => {
  return (
    <div className={styles.SearchResults}>
      <h2>Results</h2>
      <Tracklist 
        tracks={searchResults} 
        onAdd={onAdd} 
        isRemoval={false}
        playlistTracks={playlistTracks}
      />
    </div>
  );
};

export default SearchResults;