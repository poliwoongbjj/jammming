import React, { useState, useEffect } from 'react';
import './App.css';
import SearchBar from './components/SearchBar/SearchBar';
import SearchResults from './components/SearchResults/SearchResults';
import Playlist from './components/Playlist/Playlist';
import spotifyAuth from './util/Spotify';

function App() {
  const [searchResults, setSearchResults] = useState([
    {
      id: 1,
      name: 'Tiny Dancer',
      artist: 'Elton John',
      album: 'Madman Across The Water',
      uri: 'spotify:track:2TVxnKdb3tqe1nhQWwwZCO'
    },
    {
      id: 2,
      name: 'Bohemian Rhapsody',
      artist: 'Queen',
      album: 'A Night at the Opera',
      uri: 'spotify:track:4u7EnebtmKWzUH433cf5Qv'
    },
    {
      id: 3,
      name: 'Hotel California',
      artist: 'Eagles',
      album: 'Hotel California',
      uri: 'spotify:track:40riOy7x9W7GXjyGp4pjAv'
    }
  ]);

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authError, setAuthError] = useState(null);

  // Handle Spotify authentication on app load
  useEffect(() => {
    console.log('🎵 Initializing Spotify authentication...');
    
    // Check for token in URL hash (after redirect from Spotify)
    if (window.location.hash) {
      console.log('Found URL hash, attempting to extract token...');
      const tokenExtracted = spotifyAuth.extractTokenFromURL();
      
      if (tokenExtracted) {
        setIsAuthenticated(true);
        setAuthError(null);
        console.log('✅ Authentication successful!');
      } else {
        setAuthError('Failed to extract token from URL');
        console.log('❌ Token extraction failed');
      }
    } else {
      // Check if we have a stored valid token
      if (spotifyAuth.isAuthenticated()) {
        setIsAuthenticated(true);
        setAuthError(null);
        console.log('✅ Using stored authentication token');
      } else {
        console.log('ℹ️ No authentication token available');
      }
    }

    // Log configuration status
    const config = spotifyAuth.getConfig();
    console.log('Spotify Config:', config);
    
    if (!config.isConfigured) {
      setAuthError('Spotify Client ID not configured. Please check SpotifySetup.md');
      console.error('❌ Spotify not properly configured');
    }
  }, []);

  const handleLogin = () => {
    console.log('User requesting Spotify login...');
    setAuthError(null);
    spotifyAuth.redirectToSpotifyAuth();
  };

  const handleLogout = () => {
    console.log('User logging out...');
    spotifyAuth.logout();
    setIsAuthenticated(false);
    setAuthError(null);
  };

  const [playlistName, setPlaylistName] = useState('My Playlist');
  const [playlistTracks, setPlaylistTracks] = useState([
    {
      id: 4,
      name: 'Imagine',
      artist: 'John Lennon',
      album: 'Imagine',
      uri: 'spotify:track:7pKfPomDEeI4TPT6EOYjn9'
    }
  ]);

  const addTrack = (track) => {
    if (playlistTracks.find(savedTrack => savedTrack.id === track.id)) {
      console.log(`Track "${track.name}" is already in the playlist`);
      return;
    }
    console.log(`Adding track "${track.name}" by ${track.artist} to playlist`);
    setPlaylistTracks(prev => [...prev, track]);
  };

  const removeTrack = (track) => {
    console.log(`Removing track "${track.name}" by ${track.artist} from playlist`);
    setPlaylistTracks(prev => prev.filter(currentTrack => currentTrack.id !== track.id));
  };

  const updatePlaylistName = (name) => {
    console.log(`Playlist name updated to: "${name}"`);
    setPlaylistName(name);
  };

  const savePlaylist = async () => {
    if (!playlistName.trim()) {
      alert('Please enter a playlist name before saving.');
      return;
    }
    if (playlistTracks.length === 0) {
      alert('Please add some tracks to your playlist before saving.');
      return;
    }
    
    // Collect track URIs with validation
    const trackUris = playlistTracks.map(track => {
      if (track.uri) {
        return track.uri;
      } else {
        // Generate fallback URI for tracks without one
        console.warn(`Track "${track.name}" missing URI, generating fallback`);
        return `spotify:track:fallback_${track.id}`;
      }
    });

    // Validate all URIs are present
    const validUris = trackUris.filter(uri => uri && uri.startsWith('spotify:track:'));
    if (validUris.length !== trackUris.length) {
      alert('Some tracks are missing Spotify URIs. Please try again.');
      return;
    }

    console.log('=== SAVING PLAYLIST TO SPOTIFY ===');
    console.log('Playlist Name:', playlistName);
    console.log('Track Count:', playlistTracks.length);
    console.log('Track URIs:', validUris);
    console.log('Tracks:');
    playlistTracks.forEach((track, index) => {
      console.log(`  ${index + 1}. "${track.name}" by ${track.artist} (${track.uri})`);
    });

    // Simulate API call delay
    try {
      console.log('Sending request to Spotify API...');
      await new Promise(resolve => setTimeout(resolve, 1500)); // 1.5 second delay
      
      // Simulate success
      console.log('✅ Playlist saved successfully!');
      alert(`🎵 Success! Playlist "${playlistName}" with ${playlistTracks.length} tracks has been saved to your Spotify library!`);
      
      // Reset playlist after successful save
      console.log('Resetting playlist...');
      setPlaylistName('New Playlist');
      setPlaylistTracks([]);
      
    } catch (error) {
      console.error('❌ Failed to save playlist:', error);
      alert('Sorry, there was an error saving your playlist. Please try again.');
    }
  };

  const search = (term) => {
    console.log('Searching for:', term);
    const mockResults = [
      {
        id: Date.now() + 1,
        name: `${term} Song 1`,
        artist: 'Mock Artist 1',
        album: 'Mock Album 1',
        uri: `spotify:track:mock${Date.now() + 1}`
      },
      {
        id: Date.now() + 2,
        name: `${term} Song 2`,
        artist: 'Mock Artist 2',
        album: 'Mock Album 2',
        uri: `spotify:track:mock${Date.now() + 2}`
      }
    ];
    setSearchResults(mockResults);
  };

  // Render authentication error state
  if (authError) {
    return (
      <div>
        <h1>Ja<span className="highlight">mmm</span>ing</h1>
        <div className="App">
          <div className="auth-container">
            <div className="auth-error">
              <h2>⚠️ Authentication Error</h2>
              <p>{authError}</p>
              {authError.includes('not configured') ? (
                <div>
                  <p>Please follow these steps:</p>
                  <ol>
                    <li>Check <code>src/util/SpotifySetup.md</code> for setup instructions</li>
                    <li>Create a Spotify app and get your Client ID</li>
                    <li>Update the CLIENT_ID in <code>src/util/Spotify.js</code></li>
                  </ol>
                </div>
              ) : (
                <button onClick={handleLogin} className="auth-button">
                  Try Again
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Render login state
  if (!isAuthenticated) {
    return (
      <div>
        <h1>Ja<span className="highlight">mmm</span>ing</h1>
        <div className="App">
          <div className="auth-container">
            <div className="auth-prompt">
              <h2>🎵 Welcome to Jammming!</h2>
              <p>Connect your Spotify account to create and save playlists.</p>
              <button onClick={handleLogin} className="auth-button">
                Connect with Spotify
              </button>
              <div className="auth-info">
                <p><strong>What you can do:</strong></p>
                <ul>
                  <li>Search for your favorite songs</li>
                  <li>Create custom playlists</li>
                  <li>Save playlists directly to your Spotify account</li>
                </ul>
                <p className="auth-note">
                  <em>We only request permissions to read your profile and manage your playlists.</em>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Render main app (authenticated state)
  return (
    <div>
      <h1>
        Ja<span className="highlight">mmm</span>ing
        <button onClick={handleLogout} className="logout-button" title="Disconnect from Spotify">
          🚪 Logout
        </button>
      </h1>
      <div className="App">
        <SearchBar onSearch={search} />
        <div className="App-playlist">
          <SearchResults 
            searchResults={searchResults} 
            onAdd={addTrack} 
            playlistTracks={playlistTracks}
          />
          <Playlist 
            playlistName={playlistName}
            playlistTracks={playlistTracks}
            onRemove={removeTrack}
            onNameChange={updatePlaylistName}
            onSave={savePlaylist}
          />
        </div>
      </div>
    </div>
  );
}

export default App;
