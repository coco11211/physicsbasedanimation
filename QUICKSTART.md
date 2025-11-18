# Quick Start Guide - Windows 11

## Running the Physics Animation Engine on Windows 11

### Step 1: Install Node.js

1. Download Node.js LTS from: https://nodejs.org/
2. Run the installer and follow the installation wizard
3. Verify installation by opening Command Prompt and typing:
   ```
   node --version
   npm --version
   ```

### Step 2: Get the Project Files

1. Download or clone this repository to your computer
2. Open Command Prompt or PowerShell
3. Navigate to the project folder:
   ```
   cd path\to\physicsbasedanimation
   ```

### Step 3: Install Dependencies

In the Command Prompt/PowerShell, run:
```
npm install
```

This will download all required packages (may take 1-2 minutes).

### Step 4: Start the Application

Run:
```
npm run dev
```

You should see output like:
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

### Step 5: Open in Browser

1. Open your web browser (Chrome, Edge, Firefox)
2. Go to: `http://localhost:5173`
3. The Physics Animation Engine will load!

## First Steps in the App

1. **Create your first object**: Click the square or circle icon in the toolbar at the top
2. **Try a ragdoll**: Click "Ragdoll" → Select "Simple Ragdoll" in the left panel
3. **Play with physics**: Press the Play button in the timeline at the bottom
4. **Experiment**:
   - Click and drag objects
   - Adjust physics properties in the right panel
   - Create animations with keyframes

## Troubleshooting

### "npm is not recognized"
- Restart your Command Prompt after installing Node.js
- Or add Node.js to your PATH manually

### Port 5173 already in use
- Change the port in `vite.config.ts` or kill the process using that port

### Application won't load
- Make sure you're accessing `http://localhost:5173` (not https)
- Check if any firewall is blocking the connection
- Try a different browser

## Stopping the Application

Press `Ctrl+C` in the Command Prompt where `npm run dev` is running.

## Next Steps

- Check out the full README.md for detailed features
- Explore all the tools and presets
- Export your creations using the Export button

Enjoy creating physics-driven animations!
