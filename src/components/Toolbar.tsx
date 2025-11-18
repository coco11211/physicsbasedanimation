import React from 'react';
import { useStore } from '../store/useStore';
import {
  MousePointer2,
  Move,
  RotateCw,
  Square,
  Circle,
  Link,
  GitBranch,
} from 'lucide-react';
import { Tool } from '../types';

const tools: { id: Tool; icon: React.ReactNode; label: string; shortcut?: string }[] = [
  { id: 'select', icon: <MousePointer2 size={20} />, label: 'Select', shortcut: 'V' },
  { id: 'move', icon: <Move size={20} />, label: 'Move', shortcut: 'M' },
  { id: 'rotate', icon: <RotateCw size={20} />, label: 'Rotate', shortcut: 'R' },
  { id: 'create-box', icon: <Square size={20} />, label: 'Box', shortcut: 'B' },
  { id: 'create-circle', icon: <Circle size={20} />, label: 'Circle', shortcut: 'C' },
  { id: 'create-joint', icon: <Link size={20} />, label: 'Joint', shortcut: 'J' },
  { id: 'create-ik', icon: <GitBranch size={20} />, label: 'IK Chain', shortcut: 'I' },
];

export const Toolbar: React.FC = () => {
  const { tool, setTool } = useStore();

  React.useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      const toolMap: Record<string, Tool> = {
        v: 'select',
        m: 'move',
        r: 'rotate',
        b: 'create-box',
        c: 'create-circle',
        j: 'create-joint',
        i: 'create-ik',
      };

      const newTool = toolMap[e.key.toLowerCase()];
      if (newTool) {
        setTool(newTool);
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [setTool]);

  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10">
      <div className="panel flex items-center gap-1 p-2">
        {tools.map((t) => (
          <button
            key={t.id}
            onClick={() => setTool(t.id)}
            className={`
              relative group p-2.5 rounded transition-all
              ${tool === t.id
                ? 'bg-accent-primary text-white'
                : 'hover:bg-dark-hover text-gray-400 hover:text-gray-200'
              }
            `}
            title={`${t.label}${t.shortcut ? ` (${t.shortcut})` : ''}`}
          >
            {t.icon}

            {/* Tooltip */}
            <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
              <div className="bg-dark-elevated border border-dark-border rounded px-2 py-1 text-xs whitespace-nowrap">
                {t.label}
                {t.shortcut && (
                  <span className="ml-2 text-gray-500">({t.shortcut})</span>
                )}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
