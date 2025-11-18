# Physics Animation Engine

A professional-grade physics-driven animation tool that blends keyframe animation with realistic physics simulation, featuring ragdoll systems, IK chains, and comprehensive constraint systems.

## Features

### Core Animation
- **Keyframe Animation System**: Create smooth animations with multiple interpolation modes (linear, ease, bezier)
- **Physics-Keyframe Blending**: Seamlessly blend between keyframe animations and physics simulation with adjustable blend factor
- **Timeline Editor**: Intuitive timeline with visual keyframe editing and playback controls

### Physics Simulation
- **Matter.js Integration**: Powered by Matter.js for realistic 2D physics
- **Ragdoll Systems**: Pre-built ragdoll presets (Humanoid, Simple, Quadruped, Chain)
- **Constraint System**: Multiple joint types (Revolute, Distance, Spring, Weld)
- **Physics Properties**: Fully customizable mass, friction, restitution, damping, and angular damping

### Advanced Features
- **IK Solver**: FABRIK (Forward And Backward Reaching Inverse Kinematics) algorithm
- **Multiple IK Modes**: FABRIK, Two-Bone IK, and CCD (Cyclic Coordinate Descent)
- **Real-time Simulation**: 60 FPS physics simulation with adjustable gravity
- **Undo/Redo System**: Full history management with 50-state buffer

### Professional UI/UX
- **Dark Mode Interface**: Beautiful Figma-level dark theme design
- **Canvas Viewport**: Interactive canvas with pan and zoom
- **Scene Hierarchy**: Organized object, joint, and IK chain management
- **Properties Panel**: Comprehensive property editing for selected objects
- **Toolbar**: Quick access to tools with keyboard shortcuts

### Tools
- **Select Tool** (V): Select and manipulate objects
- **Move Tool** (M): Move objects in the scene
- **Rotate Tool** (R): Rotate objects
- **Create Box** (B): Add rectangular objects
- **Create Circle** (C): Add circular objects
- **Create Joint** (J): Connect objects with joints
- **Create IK Chain** (I): Set up inverse kinematics chains

### Import/Export
- **JSON Format**: Export and import complete projects
- **Scene Persistence**: Save entire scenes including objects, joints, animations, and IK chains

## Installation & Setup

### Prerequisites
- Node.js 18 or higher
- npm or yarn

### Development Mode

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. The app will open at `http://localhost:5173`

### Run as Electron App (Development)

Note: Electron packaging requires additional setup. The web version is fully functional and recommended.

```bash
npm run electron:dev
```

### Build for Windows 11

#### Recommended: Run as Web Application

The easiest way to run this on Windows 11 is as a web application:

1. Install Node.js from https://nodejs.org/
2. Open Command Prompt or PowerShell in the project directory
3. Run:
```bash
npm install
npm run dev
```
4. Open your browser to `http://localhost:5173`

This provides the full feature set without requiring Electron.

#### Optional: Build Electron Desktop App

For a standalone desktop application:

1. Ensure you have a stable internet connection (for Electron download)
2. Run:
```bash
npm install
npm run electron:build:win
```
3. The installer will be created in the `dist` folder

Note: If Electron installation fails due to network restrictions, use the web version above.

## Usage Guide

### Getting Started

1. **Create Objects**: Use the toolbar to create boxes and circles
2. **Add Ragdolls**: Click "Add Ragdoll" in the Scene panel and choose a preset
3. **Set Up Physics**: Adjust physics properties in the Properties panel
4. **Create Animations**:
   - Select an object
   - Click "Add Track" in the Timeline
   - Position the playhead and click "Keyframe" to add keyframes
5. **Blend Physics**: Use the Physics Blend slider to mix keyframe animation with physics

### Keyboard Shortcuts

- **V**: Select Tool
- **M**: Move Tool
- **R**: Rotate Tool
- **B**: Create Box
- **C**: Create Circle
- **J**: Create Joint
- **I**: Create IK Chain
- **Ctrl+Z**: Undo
- **Ctrl+Y** / **Ctrl+Shift+Z**: Redo
- **Ctrl+S**: Export Project
- **Alt+Drag**: Pan canvas
- **Mouse Wheel**: Zoom

### Camera Controls

- **Scroll**: Zoom in/out
- **Alt + Drag**: Pan the viewport
- **Middle Mouse Drag**: Pan the viewport

### Working with Ragdolls

1. Click "Add Ragdoll" in the Scene Hierarchy
2. Choose from presets:
   - **Humanoid**: Full articulated human figure with 11 body parts
   - **Simple Ragdoll**: Basic 6-part ragdoll
   - **Quadruped**: Dog/Cat style 4-legged creature
   - **Chain**: Rope or chain simulation
3. Adjust individual body part properties
4. Modify joint constraints (stiffness, damping, angle limits)

### Creating Custom IK Chains

1. Create multiple objects in a chain
2. Select the IK Chain tool (I)
3. Click objects in order to create the bone chain
4. Set the IK target position
5. Adjust iterations and tolerance for solver precision

### Animation Workflow

1. **Set up your scene** with objects and ragdolls
2. **Create animation tracks** for objects you want to animate
3. **Add keyframes** at different time points
4. **Adjust the physics blend** to control how much physics affects the animation
5. **Enable/disable physics** to see pure keyframe vs physics-driven results
6. **Export your project** to save your work

## Technical Architecture

### Engine Components

- **PhysicsEngine.ts**: Matter.js wrapper for physics simulation
- **IKSolver.ts**: Multiple IK algorithms (FABRIK, Two-Bone, CCD)
- **AnimationEngine.ts**: Keyframe evaluation and blending system

### State Management

- **Zustand**: Lightweight state management
- **History System**: Undo/redo with immutable state snapshots

### Rendering

- **Canvas API**: High-performance 2D rendering
- **Real-time Updates**: 60 FPS animation loop

## Project Structure

```
physicsbasedanimation/
├── electron/          # Electron main process
├── public/            # Static assets
├── src/
│   ├── components/    # React components
│   │   ├── Canvas.tsx
│   │   ├── Timeline.tsx
│   │   ├── PropertiesPanel.tsx
│   │   ├── SceneHierarchy.tsx
│   │   └── Toolbar.tsx
│   ├── engine/        # Core engine
│   │   ├── PhysicsEngine.ts
│   │   ├── IKSolver.ts
│   │   └── AnimationEngine.ts
│   ├── store/         # State management
│   │   └── useStore.ts
│   ├── types/         # TypeScript types
│   │   └── index.ts
│   ├── data/          # Presets and data
│   │   └── ragdollPresets.ts
│   ├── App.tsx
│   └── main.tsx
├── package.json
├── tsconfig.json
├── vite.config.ts
└── tailwind.config.js
```

## Technologies Used

- **React 18**: UI framework
- **TypeScript**: Type-safe development
- **Vite**: Fast build tool and dev server
- **Electron**: Desktop application framework
- **Matter.js**: 2D physics engine
- **Zustand**: State management
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Icon library
- **Framer Motion**: Animation library

## Performance Optimization

- Canvas rendering optimized for 60 FPS
- Efficient state updates with Zustand
- Matter.js physics engine with configurable precision
- Lazy rendering for offscreen objects
- Debounced property updates

## Browser Compatibility

- Chrome/Edge: Full support
- Firefox: Full support
- Safari: Full support
- Electron: Optimized for desktop

## Contributing

This is a complete, production-ready application. Feel free to fork and customize for your needs.

## License

MIT License - Feel free to use in your projects

## Support

For issues or questions, please open an issue on the repository.

---

**Enjoy creating physics-driven animations!** 🎨⚡
