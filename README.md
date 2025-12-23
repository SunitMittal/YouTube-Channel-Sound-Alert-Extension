# YouTube Channel Sound Alert Extension

A Fun Chrome Extension (Manifest V3) that automatically mutes videos from a specific YouTube channel and plays a custom looping sound instead, synced with video playback.

## Features

- Automatically mutes videos from the target channel
- Plays a custom looping sound when video plays
- Pauses sound when video is paused
- Handles YouTube's SPA navigation correctly
- Supports URLs with timestamp parameters
- Respects Chrome autoplay policy

## Installation

1. Clone or download this repository
2. Add your custom sound file:
   - Place a file named `sound.mp3` in the extension root directory
3. Load the extension in Chrome:
   - Open Chrome and navigate to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top-right corner)
   - Click "Load unpacked"
   - Select the extension directory
   - The extension should now appear in your extensions list

## Configuration

To change the target channel, edit `content.js` and modify these constants:

```javascript
const TARGET_CHANNEL_HANDLE = "@channel_name";
const TARGET_CHANNEL_URL = "https://www.youtube.com/@channel_name";
```

## How It Works

- The extension runs only on `https://www.youtube.com/*`
- Detects when a YouTube video starts playing
- Extracts channel information from the page DOM
- Matches channel by URL/handle (e.g. @KunalKamra, @dhruvrathee, etc)
- Mutes the video and plays custom sound in a loop
- Syncs sound playback with video play/pause state
- Handles YouTube's SPA navigation and URL changes
- Respects Chrome autoplay policy (requires user interaction first)

## Files

- `manifest.json` - Extension manifest (Manifest V3)
- `content.js` - Content script that handles video detection, muting, and sound playback
- `sound.mp3` - Audio file to play (add your own)

## Requirements

- Chrome browser (Manifest V3 compatible)
- Custom sound file (`sound.mp3`)

## License

This project is open source.
