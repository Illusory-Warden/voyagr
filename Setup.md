# Setup Guide

This guide will help you set up and run Voyagr on your computer, step by step.

## Prerequisites

Before starting, you need to install these on your computer:

### 1. Install Node.js

1. Go to https://nodejs.org/
2. Download the **LTS** (Long Term Support) version
3. Run the installer and follow the instructions
4. When done, open a terminal/command prompt and type:
   ```
   node --version
   ```
   You should see a version number like `v18.17.0`

### 2. Install Git (optional, for cloning)

1. Go to https://git-scm.com/downloads
2. Download and install for your operating system

## Getting the Code

### Option A: Download ZIP

1. Click the green "Code" button on GitHub
2. Select "Download ZIP"
3. Extract the ZIP file to a folder

### Option B: Clone with Git

Open terminal and run:
```bash
git clone <repository-url>
cd voyagr
```

## Running the App

### Step 1: Open Terminal

- **Windows**: Press `Win + R`, type `cmd`, press Enter
- **Mac**: Press `Cmd + Space`, type `Terminal`, press Enter
- **Linux**: Press `Ctrl + Alt + T`

### Step 2: Navigate to Project Folder

```bash
cd path/to/voyagr
```

For example:
```bash
cd Downloads/voyagr
```

### Step 3: Install Dependencies

```bash
npm install
```

Wait for it to finish (may take 1-2 minutes).

### Step 4: Start the App

```bash
npm run dev
```

### Step 5: Open in Browser

The terminal will show something like:
```
Local: http://localhost:5173/
```

Open that URL in your browser!

## Installing as a PWA

To install Voyagr on your device:

1. Open the app in Chrome/Edge
2. Look for the install icon in the address bar
3. Click "Install"

Or on mobile:
1. Open in Safari (iOS) or Chrome (Android)
2. Tap Share → "Add to Home Screen"

## Troubleshooting

### "npm: command not found"
Node.js is not installed. Go back to Prerequisites step 1.

### "EACCES permission denied"
On Mac/Linux, try:
```bash
sudo npm install
```

### Port already in use
Change the port:
```bash
npm run dev -- --port 3000
```

## That's it! 🎉

Your app is now running. Create your first trip and start planning!
