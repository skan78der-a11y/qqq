# Four.meme Voting Page

## Overview
This is a static website for the Four.meme memecoin voting page. It's a pre-built, bundled application that displays a voting interface for memecoin listings on the BNB Chain.

## Technology Stack
- **Frontend**: React (pre-bundled)
- **Server**: Node.js with Express
- **Port**: 5000 (required for Replit webview)

## Project Structure
- `index.html` - Main HTML file with embedded voting interface
- `bundle.js`, `main.js`, `fpbundle.js`, `modals.js` - Pre-bundled JavaScript
- `*.css` - Stylesheets
- `*.png`, `*.svg`, `*.otf` - Static assets (images and fonts)
- `server.js` - Express server for Replit (uses app.listen())
- `app.js` - Express server for cPanel (exports app for Phusion Passenger)
- `package.json` - Node.js dependencies
- `CPANEL_DEPLOYMENT.md` - Complete cPanel deployment guide

## Setup
The project is configured to run on Replit with:
1. Node.js 20 runtime
2. Express server serving static files on port 5000
3. Cache-control headers to prevent caching issues
4. Workflow configured to auto-start the server

## Features
- **Dynamic Token Pages with DexScreener API**: Automatically displays token-specific voting pages
  - Access via `four.vote/{tokenAddress}` where tokenAddress is a BSC token address (e.g., 0xC3f3...)
  - Fetches real-time token data from DexScreener API (no API key required)
  - Automatically replaces profile picture with the token's logo from DexScreener
  - Automatically replaces "SELECT COIN" with the token's symbol
  - Falls back to default page if token data is unavailable
  - Works for any BSC token listed on DexScreener
  - API endpoint: `https://api.dexscreener.com/latest/dex/tokens/{address}`
- **Visit Tracking**: Sends Telegram notifications for EVERY website visit
  - Sends notification on every page load, including reloads
  - Includes **actual country flag emoji** based on visitor's location (e.g., 🇮🇹 for Italy, 🇺🇸 for USA)
  - Tracks visitor IP, geolocation (city, country), user agent, timestamp, and path
  - Filters out static asset requests (images, CSS, JS files) to avoid spam
  - Uses Telegram Bot API for real-time notifications
  - Uses ip-api.com HTTP API for IP geolocation lookup
  - Note: localhost/internal IPs show 🌍 globe emoji since they can't be geolocated
- **Animated Live Vote Feed**: Dynamic voting activity display
  - Shows new votes every 5 seconds with smooth slide-in animation
  - Uses 27 different profile pictures (a1-a28.svg)
  - Displays random wallet addresses and timestamps
  - Maintains up to 6 visible entries
  - Hover effects on profile pictures

## Environment Variables
- `TELEGRAM_BOT_TOKEN`: Bot token from @BotFather (format: XXXXXXXXX:XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX)
- `TELEGRAM_CHAT_ID`: Chat ID where notifications are sent (format: -XXXXXXXXXXXX)

## Replit Configuration
- **Workflow**: `server` workflow configured to run `npm start` on port 5000 with webview output
- **Deployment**: Configured for autoscale deployment with `node server.js`
- **Dependencies**: Express 4.21.2 installed via npm
- **Server Configuration**:
  - Binds to 0.0.0.0:5000 for proper Replit proxy support
  - Cache-Control headers prevent stale content
  - Static file serving from root directory
  - Fallback to index.html for SPA routing

## Deployment Options

### Replit (Default)
- Use `server.js` with the configured workflow
- Runs on port 5000 with webview output
- Works out of the box

### cPanel Hosting
- Use `app.js` (supports subdirectory deployment with BASE_PATH environment variable)
- Set Application Startup File to `app.js` in cPanel Node.js setup
- **Critical**: Add environment variable `BASE_PATH=/vote` (or your subdirectory path) in cPanel
- See `DEPLOY_TO_CPANEL.txt` for complete step-by-step instructions
- Key differences:
  - cPanel uses Phusion Passenger (requires module.exports instead of app.listen)
  - app.js uses router pattern to support subdirectory paths via BASE_PATH env var

## Recent Changes
- **2025-11-12**: Fixed website JavaScript errors (FINAL FIX)
  - Removed duplicate script loading (bundle.js, fpbundle.js, modals.js were causing conflicts)
  - Eliminated "Can't create duplicate variable" error
  - Fixed script paths to use absolute URLs (/ instead of ./) to work with dynamic token routes
  - Removed problematic scrapbook loader scripts causing JavaScript errors
  - **Final working configuration**: Only main.js and vote-feed-animator.js are loaded
  - All JavaScript conflicts resolved - app now works correctly
  - Cache-Control headers ensure users always get latest version
- **2025-11-12**: Fixed cPanel subdirectory routing
  - Refactored `app.js` to use Express Router with BASE_PATH environment variable
  - Now supports deployment to subdirectories (e.g., moonshot.com/vote/)
  - Created `DEPLOY_TO_CPANEL.txt` - Complete deployment guide with environment variable setup
  - Cleaned up unnecessary files (exampleindex.html, index.php, etc.)
  - Key fix: Router pattern with BASE_PATH resolves "Cannot GET" errors in cPanel subdirectories
- **2025-11-12**: Added cPanel deployment support
  - Created `app.js` - cPanel-compatible version that exports the Express app
  - Key fix: cPanel uses Phusion Passenger which manages the server (no app.listen() needed)
  - `server.js` remains for Replit, `app.js` for cPanel hosting
- **2025-11-12**: Added DexScreener API integration for dynamic token pages
  - Implemented `/:address` routing to automatically detect BSC token addresses
  - Integrated DexScreener API to fetch real-time token data (name, symbol, logo)
  - Profile picture dynamically updates to token's logo from DexScreener CDN
  - Coin name ("SELECT COIN") automatically replaced with token symbol
  - Graceful fallback to default page when token data unavailable
  - Tested with address 0xC3f340FfED05a7020b308b8b426c6e8e6d044444 (P2 token)
  - No API key required - uses public DexScreener API
- **2025-11-12**: Fixed geolocation to show actual country flag emojis
  - Switched from ipapi.co (rate-limited) to ip-api.com HTTP API
  - Country flags now work correctly (🇮🇹 🇺🇸 🇬🇧 etc.) instead of globe emoji
  - Tested and verified geolocation working for real visitor IPs
- **2025-11-12**: Fixed visit tracker to send notifications on every visit
  - Removed IP tracking Set that was preventing reload notifications
  - Now sends notification for every page visit, including reloads
  - Notifications include country flag emoji based on geolocation
  - Set up Telegram credentials (TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID)
  - Verified notifications are working correctly
- **2025-11-12**: GitHub import completed and configured for Replit
  - Installed npm dependencies (Express)
  - Configured workflow to run on port 5000 with webview
  - Set up deployment configuration for production
  - Verified website functionality with screenshot
- **2025-11-12**: Added visit tracking with Telegram notifications
  - Implemented middleware to track website visits
  - Integrated Telegram Bot API for real-time notifications
  - Added formatted messages with timestamp, IP, path, and user agent
