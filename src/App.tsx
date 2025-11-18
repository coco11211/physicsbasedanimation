import { useEffect } from 'react';
import { Canvas } from './components/Canvas';
import { Toolbar } from './components/Toolbar';
import { Timeline } from './components/Timeline';
import { PropertiesPanel } from './components/PropertiesPanel';
import { SceneHierarchy } from './components/SceneHierarchy';
import { useStore } from './store/useStore';
import {
  Menu,
  Undo2,
  Redo2,
  Download,
  Upload,
} from 'lucide-react';

function App() {
  const { undo, redo, history, loadProject, objects, joints, ikChains, animationTracks, animationState, camera } = useStore();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          redo();
        } else {
          undo();
        }
      }

      if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
        e.preventDefault();
        redo();
      }

      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        handleExport();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo]);

  const handleExport = () => {
    const project = {
      name: 'Animation Project',
      objects,
      joints,
      ikChains,
      animationTracks,
      animationState,
      selectedObjectIds: [],
      camera,
    };

    const json = JSON.stringify(project, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `animation-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const project = JSON.parse(e.target?.result as string);
          loadProject(project);
        } catch (error) {
          console.error('Failed to load project:', error);
          alert('Failed to load project file');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  return (
    <div className="w-screen h-screen flex flex-col bg-dark-bg text-gray-100">
      {/* Top Menu Bar */}
      <div className="h-12 bg-dark-surface border-b border-dark-border flex items-center justify-between px-4">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Menu size={20} className="text-accent-primary" />
            <h1 className="text-lg font-semibold">Physics Animation Engine</h1>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={undo}
              disabled={history.past.length === 0}
              className="btn-icon disabled:opacity-30 disabled:cursor-not-allowed"
              title="Undo (Ctrl+Z)"
            >
              <Undo2 size={18} />
            </button>
            <button
              onClick={redo}
              disabled={history.future.length === 0}
              className="btn-icon disabled:opacity-30 disabled:cursor-not-allowed"
              title="Redo (Ctrl+Y)"
            >
              <Redo2 size={18} />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={handleImport} className="btn-secondary text-sm flex items-center gap-2" title="Import Project">
            <Upload size={16} />
            Import
          </button>
          <button onClick={handleExport} className="btn-primary text-sm flex items-center gap-2" title="Export Project (Ctrl+S)">
            <Download size={16} />
            Export
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar - Scene Hierarchy */}
        <div className="w-80 border-r border-dark-border">
          <SceneHierarchy />
        </div>

        {/* Center - Canvas */}
        <div className="flex-1 relative bg-dark-bg">
          <Canvas />
          <Toolbar />

          {/* Info Panel */}
          <div className="absolute bottom-4 left-4 panel px-3 py-2 text-xs text-gray-400 space-y-1">
            <div>Objects: {objects.length}</div>
            <div>Joints: {joints.length}</div>
            <div>IK Chains: {ikChains.length}</div>
            <div className="pt-1 border-t border-dark-border">
              <div>Zoom: {(camera.zoom * 100).toFixed(0)}%</div>
              <div className="text-gray-500 text-xs mt-1">
                Scroll to zoom • Alt+Drag to pan
              </div>
            </div>
          </div>
        </div>

        {/* Right Sidebar - Properties */}
        <div className="w-80 border-l border-dark-border">
          <PropertiesPanel />
        </div>
      </div>

      {/* Bottom Panel - Timeline */}
      <div className="border-t border-dark-border">
        <Timeline />
      </div>
    </div>
  );
}

export default App;
