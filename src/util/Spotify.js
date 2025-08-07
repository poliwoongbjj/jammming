// Spotify Web API Authentication Module
// Handles Implicit Grant Flow for Jammming App

// Spotify App Configuration
const CLIENT_ID = 'your_spotify_client_id_here';
const REDIRECT_URI = 'http://127.0.0.1:3000/'; 
const SCOPES = [
  'playlist-modify-public',
  'playlist-modify-private',
  'user-read-private',
  'user-read-email'
].join(' ');

// Spotify API Endpoints
const SPOTIFY_AUTH_URL = 'https://accounts.spotify.com/authorize';
const SPOTIFY_API_BASE = 'https://api.spotify.com/v1';

// Token storage keys
const ACCESS_TOKEN_KEY = 'spotify_access_token';
const TOKEN_EXPIRATION_KEY = 'spotify_token_expiration';

class SpotifyAuth {
  constructor() {
    this.accessToken = null;
    this.expirationTime = null;
    this._loadStoredToken();
  }

  /**
   * Load previously stored token from localStorage
   * @private
   */
  _loadStoredToken() {
    try {
      const storedToken = localStorage.getItem(ACCESS_TOKEN_KEY);
      const storedExpiration = localStorage.getItem(TOKEN_EXPIRATION_KEY);
      
      if (storedToken && storedExpiration) {
        this.accessToken = storedToken;
        this.expirationTime = parseInt(storedExpiration, 10);
        
        console.log('Loaded stored Spotify token');
        console.log('Token expires at:', new Date(this.expirationTime));
        
        // Check if token is expired
        if (this.isTokenExpired()) {
          console.log('Stored token is expired, clearing...');
          this._clearToken();
        }
      }
    } catch (error) {
      console.error('Error loading stored token:', error);
      this._clearToken();
    }
  }

  /**
   * Store token in localStorage and instance variables
   * @private
   */
  _storeToken(accessToken, expiresIn) {
    try {
      // Calculate expiration time (current time + expires_in seconds)
      const expirationTime = Date.now() + (expiresIn * 1000);
      
      this.accessToken = accessToken;
      this.expirationTime = expirationTime;
      
      localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
      localStorage.setItem(TOKEN_EXPIRATION_KEY, expirationTime.toString());
      
      console.log('Spotify token stored successfully');
      console.log('Token expires at:', new Date(expirationTime));
      
    } catch (error) {
      console.error('Error storing token:', error);
    }
  }

  /**
   * Clear stored token from localStorage and instance variables
   * @private
   */
  _clearToken() {
    this.accessToken = null;
    this.expirationTime = null;
    
    try {
      localStorage.removeItem(ACCESS_TOKEN_KEY);
      localStorage.removeItem(TOKEN_EXPIRATION_KEY);
      console.log('Spotify token cleared');
    } catch (error) {
      console.error('Error clearing token:', error);
    }
  }

  /**
   * Generate Spotify authorization URL with proper parameters
   * @returns {string} Authorization URL
   */
  getAuthURL() {
    const params = new URLSearchParams({
      client_id: CLIENT_ID,
      response_type: 'token',
      redirect_uri: REDIRECT_URI,
      scope: SCOPES,
      state: this._generateState(),
      show_dialog: 'false'
    });

    return `${SPOTIFY_AUTH_URL}?${params.toString()}`;
  }

  /**
   * Generate a random state parameter for security
   * @private
   * @returns {string} Random state string
   */
  _generateState() {
    return Math.random().toString(36).substring(2, 15) + 
           Math.random().toString(36).substring(2, 15);
  }

  /**
   * Redirect user to Spotify authorization page
   */
  redirectToSpotifyAuth() {
    console.log('Redirecting to Spotify authorization...');
    const authUrl = this.getAuthURL();
    console.log('Auth URL:', authUrl);
    window.location.href = authUrl;
  }

  /**
   * Extract access token from URL hash after redirect
   * @returns {boolean} True if token was successfully extracted
   */
  extractTokenFromURL() {
    try {
      const hash = window.location.hash;
      
      if (!hash) {
        console.log('No hash found in URL');
        return false;
      }

      console.log('Extracting token from URL hash...');
      
      // Parse hash parameters
      const params = new URLSearchParams(hash.substring(1));
      const accessToken = params.get('access_token');
      const tokenType = params.get('token_type');
      const expiresIn = params.get('expires_in');
      const state = params.get('state');
      const error = params.get('error');

      // Handle authorization errors
      if (error) {
        console.error('Spotify authorization error:', error);
        const errorDescription = params.get('error_description');
        throw new Error(`Spotify authorization failed: ${error}. ${errorDescription || ''}`);
      }

      // Validate token parameters
      if (!accessToken || !tokenType || !expiresIn) {
        console.error('Missing required token parameters');
        console.log('Received params:', {
          access_token: !!accessToken,
          token_type: tokenType,
          expires_in: expiresIn,
          state: state
        });
        throw new Error('Invalid token response from Spotify');
      }

      // Validate token type
      if (tokenType.toLowerCase() !== 'bearer') {
        throw new Error(`Unexpected token type: ${tokenType}`);
      }

      // Store the token
      this._storeToken(accessToken, parseInt(expiresIn, 10));
      
      // Clear URL hash
      this._clearURLHash();
      
      console.log('✅ Spotify token extracted and stored successfully');
      return true;

    } catch (error) {
      console.error('❌ Error extracting token from URL:', error);
      this._clearToken();
      return false;
    }
  }

  /**
   * Clear URL hash and parameters after extracting token
   * @private
   */
  _clearURLHash() {
    try {
      // Remove hash from URL without triggering page reload
      if (window.history && window.history.replaceState) {
        const cleanURL = window.location.protocol + '//' + 
                        window.location.host + 
                        window.location.pathname + 
                        window.location.search;
        window.history.replaceState(null, null, cleanURL);
        console.log('URL hash cleared successfully');
      } else {
        // Fallback for older browsers
        window.location.hash = '';
      }
    } catch (error) {
      console.error('Error clearing URL hash:', error);
    }
  }

  /**
   * Get current access token
   * @returns {string|null} Access token or null if not available
   */
  getAccessToken() {
    if (!this.accessToken) {
      console.log('No access token available');
      return null;
    }

    if (this.isTokenExpired()) {
      console.log('Access token has expired');
      this._clearToken();
      return null;
    }

    return this.accessToken;
  }

  /**
   * Check if current token is expired
   * @returns {boolean} True if token is expired or not available
   */
  isTokenExpired() {
    if (!this.accessToken || !this.expirationTime) {
      return true;
    }

    const now = Date.now();
    const timeUntilExpiry = this.expirationTime - now;
    
    // Consider token expired if it expires within 5 minutes
    const EXPIRY_BUFFER = 5 * 60 * 1000; // 5 minutes in milliseconds
    
    return timeUntilExpiry <= EXPIRY_BUFFER;
  }

  /**
   * Get time remaining until token expires
   * @returns {number} Milliseconds until expiration, or 0 if expired
   */
  getTimeUntilExpiry() {
    if (!this.expirationTime) {
      return 0;
    }

    const timeRemaining = this.expirationTime - Date.now();
    return Math.max(0, timeRemaining);
  }

  /**
   * Check if user is authenticated
   * @returns {boolean} True if user has valid token
   */
  isAuthenticated() {
    return !!this.getAccessToken();
  }

  /**
   * Log out user by clearing stored token
   */
  logout() {
    console.log('Logging out user...');
    this._clearToken();
  }

  /**
   * Get user profile information
   * @returns {Promise<Object>} User profile data
   */
  async getUserProfile() {
    const accessToken = this.getAccessToken();
    if (!accessToken) {
      throw new Error('No valid access token available');
    }

    try {
      const response = await fetch(`${SPOTIFY_API_BASE}/me`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch user profile: ${response.status}`);
      }

      const userData = await response.json();
      console.log('User profile fetched:', userData.display_name);
      return userData;

    } catch (error) {
      console.error('Error fetching user profile:', error);
      throw error;
    }
  }

  /**
   * Make authenticated request to Spotify API
   * @param {string} endpoint - API endpoint (without base URL)
   * @param {Object} options - Fetch options
   * @returns {Promise<Response>} Fetch response
   */
  async apiRequest(endpoint, options = {}) {
    const accessToken = this.getAccessToken();
    if (!accessToken) {
      throw new Error('No valid access token available. Please authenticate first.');
    }

    const url = `${SPOTIFY_API_BASE}${endpoint}`;
    const requestOptions = {
      ...options,
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        ...options.headers
      }
    };

    console.log(`Making API request to: ${endpoint}`);
    
    try {
      const response = await fetch(url, requestOptions);
      
      if (response.status === 401) {
        console.log('Token expired, clearing stored token');
        this._clearToken();
        throw new Error('Authentication expired. Please log in again.');
      }
      
      return response;
    } catch (error) {
      console.error(`API request failed for ${endpoint}:`, error);
      throw error;
    }
  }

  /**
   * Get configuration status
   * @returns {Object} Configuration information
   */
  getConfig() {
    return {
      clientId: CLIENT_ID,
      redirectUri: REDIRECT_URI,
      scopes: SCOPES.split(' '),
      isConfigured: CLIENT_ID !== 'your_spotify_client_id_here',
      hasToken: !!this.accessToken,
      tokenExpired: this.isTokenExpired(),
      timeUntilExpiry: this.getTimeUntilExpiry()
    };
  }
}

// Create singleton instance
const spotifyAuth = new SpotifyAuth();

// Export singleton instance and class for testing
export default spotifyAuth;
export { SpotifyAuth, CLIENT_ID, REDIRECT_URI, SCOPES };