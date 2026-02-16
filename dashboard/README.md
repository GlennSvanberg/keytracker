# TypeTracker Dashboard

A beautiful desktop dashboard for your typing statistics. Built with Next.js and Tauri.

## Features

- **Favorite keypresses** – See your most-used keys
- **Activity over time** – Track keypresses per session
- **Active time** – Total and longest session duration
- **Typing speed** – WPM estimates per batch
- **Unused keys** – Keys you haven't pressed yet

## Quick Start (Web)

Run the dashboard as a web app (reads stats from parent `typetracker` folder):

```bash
cd dashboard
npm install
npm run dev
```

Open http://localhost:3000

## Desktop App (Tauri)

Build a native desktop app:

```bash
cd dashboard
npm install
npm run tauri:dev    # Development
npm run tauri:build # Production build
```

For the desktop app to find your stats, either:

1. Run the app from the `typetracker` folder (where `key_stats_*.json` lives), or
2. The Rust backend looks in the current directory and parent directory automatically

## Requirements

- Node.js 18+
- For Tauri: Rust, and platform-specific build tools (see [Tauri prerequisites](https://tauri.app/v1/guides/getting-started/prerequisites))
