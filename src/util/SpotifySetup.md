# Spotify API Setup Guide for Jammming

## 1. Create Spotify App

1. Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Log in with your Spotify account
3. Click "Create an App"
4. Fill in the details:
   - **App Name**: `Jammming`
   - **App Description**: `A React app for creating Spotify playlists`
   - **Website**: `http://127.0.0.1:3000`
   - **Redirect URI**: `http://127.0.0.1:3000/`
5. Check the boxes to agree to terms
6. Click "Create"

## 2. Configure Your App

1. In your new app's dashboard, click "Settings"
2. Note your **Client ID** (you'll need this)
3. Add Redirect URIs:
   - Click "Edit Settings"
   - Add `http://127.0.0.1:3000/` to Redirect URIs
   - Add `https://yourdomain.com/` if deploying to production
   - Save settings

## 3. Update Configuration

1. Open `src/util/Spotify.js`
2. Replace `'your_spotify_client_id_here'` with your actual Client ID:
   ```javascript
   const CLIENT_ID = 'your_actual_client_id_from_spotify_dashboard';
   ```
3. Update `REDIRECT_URI` if needed:
   ```javascript
   const REDIRECT_URI = 'http://127.0.0.1:3000/'; // For development
   // const REDIRECT_URI = 'https://yourdomain.com/'; // For production
   ```

## 4. Required Scopes

The app requests these Spotify permissions:
- `playlist-modify-public`: Create and modify public playlists
- `playlist-modify-private`: Create and modify private playlists  
- `user-read-private`: Read user profile data
- `user-read-email`: Read user email address

## 5. Security Notes

⚠️ **Important Security Considerations:**

- **127.0.0.1 Required**: Spotify now requires `http://127.0.0.1:3000/` instead of `localhost` for local development due to enhanced security requirements.
- **Client ID is Public**: The Client ID will be visible in your frontend code. This is normal for the Implicit Grant flow.
- **No Client Secret**: Never put your Client Secret in frontend code. The Implicit Grant flow doesn't use it.
- **HTTPS in Production**: Always use HTTPS in production for security.
- **Redirect URI Validation**: Spotify validates the redirect URI against your app settings exactly.

## 6. Testing Authentication

1. Start your development server: `npm start`
2. Open your browser to `http://127.0.0.1:3000/` (React dev server should automatically use this)
3. Open browser console to see authentication logs
4. The app will automatically try to extract tokens from URL on load
5. Check `spotifyAuth.isAuthenticated()` in console to verify

**Note**: If your React development server is still using `localhost:3000`, you can configure it to use `127.0.0.1:3000` by:

1. **Option 1**: Set the HOST environment variable:
   ```bash
   HOST=127.0.0.1 npm start
   ```

2. **Option 2**: Add to your `.env` file:
   ```
   HOST=127.0.0.1
   ```

3. **Option 3**: Modify your `package.json` start script:
   ```json
   "scripts": {
     "start": "HOST=127.0.0.1 react-scripts start"
   }
   ```

## 7. Environment Variables (Optional)

For better security in production, you can use environment variables:

1. Create `.env` file in project root (you can copy from `.env.example`):
   ```
   REACT_APP_SPOTIFY_CLIENT_ID=your_client_id_here
   REACT_APP_REDIRECT_URI=http://127.0.0.1:3000/
   HOST=127.0.0.1
   PORT=3000
   ```

2. Update `Spotify.js`:
   ```javascript
   const CLIENT_ID = process.env.REACT_APP_SPOTIFY_CLIENT_ID || 'your_fallback_client_id';
   const REDIRECT_URI = process.env.REACT_APP_REDIRECT_URI || 'http://127.0.0.1:3000/';
   ```

3. Add `.env` to `.gitignore`

## 8. Troubleshooting

### Common Issues:

**"Invalid client" error**:
- Check that your Client ID is correct
- Verify Client ID doesn't have extra spaces

**"Invalid redirect URI" error**:
- Ensure redirect URI in code matches exactly with Spotify app settings
- Include trailing slash: `http://127.0.0.1:3000/`

**"Access denied" error**:
- User declined authorization
- Check that all required scopes are properly configured

**Token not extracting**:
- Check browser console for errors
- Verify URL hash contains access_token parameter
- Ensure no browser extensions are interfering

### Debug Information:

Use these methods in browser console:
```javascript
// Check authentication status
spotifyAuth.isAuthenticated()

// Get configuration
spotifyAuth.getConfig()

// Check token expiration
spotifyAuth.isTokenExpired()

// Get current token (for debugging)
spotifyAuth.getAccessToken()
```

## 9. Production Deployment

When deploying to production:

1. Update `REDIRECT_URI` to your production domain
2. Add production domain to Spotify app settings
3. Ensure HTTPS is used
4. Update any environment variables
5. Test the authentication flow on production

## 10. API Rate Limits

Spotify has rate limits:
- **100 requests per minute** for most endpoints
- **1000 requests per hour** total
- The module includes basic error handling for rate limits