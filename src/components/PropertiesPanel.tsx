import React from 'react';
import { useStore } from '../store/useStore';
import { Settings, Trash2 } from 'lucide-react';

export const PropertiesPanel: React.FC = () => {
  const { objects, selectedObjectIds, updateObject, deleteObject } = useStore();

  if (selectedObjectIds.length === 0) {
    return (
      <div className="panel w-80 h-full flex flex-col">
        <div className="panel-header">Properties</div>
        <div className="flex-1 flex items-center justify-center text-gray-500 text-sm">
          No object selected
        </div>
      </div>
    );
  }

  if (selectedObjectIds.length > 1) {
    return (
      <div className="panel w-80 h-full flex flex-col">
        <div className="panel-header">Properties</div>
        <div className="flex-1 flex items-center justify-center text-gray-500 text-sm">
          {selectedObjectIds.length} objects selected
        </div>
      </div>
    );
  }

  const obj = objects.find((o) => o.id === selectedObjectIds[0]);
  if (!obj) return null;

  return (
    <div className="panel w-80 h-full flex flex-col">
      <div className="panel-header flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Settings size={16} />
          <span>Properties</span>
        </div>
        <button
          onClick={() => deleteObject(obj.id)}
          className="btn-icon text-accent-danger hover:bg-red-900/20"
          title="Delete"
        >
          <Trash2 size={16} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-custom">
        <div className="p-4 space-y-4">
          {/* Basic Properties */}
          <section>
            <h3 className="text-xs font-semibold text-gray-400 mb-2 uppercase">Basic</h3>
            <div className="space-y-2">
              <label className="block">
                <span className="text-xs text-gray-400">Name</span>
                <input
                  type="text"
                  value={obj.name}
                  onChange={(e) => updateObject(obj.id, { name: e.target.value })}
                  className="w-full mt-1"
                />
              </label>

              <label className="block">
                <span className="text-xs text-gray-400">Color</span>
                <div className="flex gap-2 mt-1">
                  <input
                    type="color"
                    value={obj.color}
                    onChange={(e) => updateObject(obj.id, { color: e.target.value })}
                    className="w-12 h-8 rounded cursor-pointer"
                  />
                  <input
                    type="text"
                    value={obj.color}
                    onChange={(e) => updateObject(obj.id, { color: e.target.value })}
                    className="flex-1"
                  />
                </div>
              </label>

              <div className="flex gap-2">
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={obj.visible}
                    onChange={(e) => updateObject(obj.id, { visible: e.target.checked })}
                  />
                  <span className="text-gray-400">Visible</span>
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={obj.locked}
                    onChange={(e) => updateObject(obj.id, { locked: e.target.checked })}
                  />
                  <span className="text-gray-400">Locked</span>
                </label>
              </div>
            </div>
          </section>

          {/* Transform */}
          <section>
            <h3 className="text-xs font-semibold text-gray-400 mb-2 uppercase">Transform</h3>
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="text-xs text-gray-400">X</span>
                  <input
                    type="number"
                    value={obj.position.x.toFixed(1)}
                    onChange={(e) =>
                      updateObject(obj.id, {
                        position: { ...obj.position, x: parseFloat(e.target.value) || 0 },
                      })
                    }
                    className="w-full mt-1"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-gray-400">Y</span>
                  <input
                    type="number"
                    value={obj.position.y.toFixed(1)}
                    onChange={(e) =>
                      updateObject(obj.id, {
                        position: { ...obj.position, y: parseFloat(e.target.value) || 0 },
                      })
                    }
                    className="w-full mt-1"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-xs text-gray-400">Rotation (deg)</span>
                <input
                  type="number"
                  value={(obj.rotation * 180 / Math.PI).toFixed(1)}
                  onChange={(e) =>
                    updateObject(obj.id, {
                      rotation: (parseFloat(e.target.value) || 0) * Math.PI / 180,
                    })
                  }
                  className="w-full mt-1"
                />
              </label>

              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="text-xs text-gray-400">Width</span>
                  <input
                    type="number"
                    value={obj.size.x.toFixed(1)}
                    onChange={(e) =>
                      updateObject(obj.id, {
                        size: { ...obj.size, x: Math.max(1, parseFloat(e.target.value) || 1) },
                      })
                    }
                    className="w-full mt-1"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-gray-400">Height</span>
                  <input
                    type="number"
                    value={obj.size.y.toFixed(1)}
                    onChange={(e) =>
                      updateObject(obj.id, {
                        size: { ...obj.size, y: Math.max(1, parseFloat(e.target.value) || 1) },
                      })
                    }
                    className="w-full mt-1"
                  />
                </label>
              </div>
            </div>
          </section>

          {/* Physics Properties */}
          <section>
            <h3 className="text-xs font-semibold text-gray-400 mb-2 uppercase">Physics</h3>
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={obj.physics.isStatic}
                  onChange={(e) =>
                    updateObject(obj.id, {
                      physics: { ...obj.physics, isStatic: e.target.checked },
                    })
                  }
                />
                <span className="text-gray-400">Static (no physics)</span>
              </label>

              <label className="block">
                <span className="text-xs text-gray-400">Mass</span>
                <input
                  type="range"
                  min="0.1"
                  max="100"
                  step="0.1"
                  value={obj.physics.mass}
                  onChange={(e) =>
                    updateObject(obj.id, {
                      physics: { ...obj.physics, mass: parseFloat(e.target.value) },
                    })
                  }
                  className="w-full mt-1"
                />
                <div className="text-xs text-gray-500 mt-1">{obj.physics.mass.toFixed(1)}</div>
              </label>

              <label className="block">
                <span className="text-xs text-gray-400">Friction</span>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={obj.physics.friction}
                  onChange={(e) =>
                    updateObject(obj.id, {
                      physics: { ...obj.physics, friction: parseFloat(e.target.value) },
                    })
                  }
                  className="w-full mt-1"
                />
                <div className="text-xs text-gray-500 mt-1">{obj.physics.friction.toFixed(2)}</div>
              </label>

              <label className="block">
                <span className="text-xs text-gray-400">Restitution (Bounciness)</span>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={obj.physics.restitution}
                  onChange={(e) =>
                    updateObject(obj.id, {
                      physics: { ...obj.physics, restitution: parseFloat(e.target.value) },
                    })
                  }
                  className="w-full mt-1"
                />
                <div className="text-xs text-gray-500 mt-1">{obj.physics.restitution.toFixed(2)}</div>
              </label>

              <label className="block">
                <span className="text-xs text-gray-400">Damping</span>
                <input
                  type="range"
                  min="0"
                  max="0.5"
                  step="0.001"
                  value={obj.physics.damping}
                  onChange={(e) =>
                    updateObject(obj.id, {
                      physics: { ...obj.physics, damping: parseFloat(e.target.value) },
                    })
                  }
                  className="w-full mt-1"
                />
                <div className="text-xs text-gray-500 mt-1">{obj.physics.damping.toFixed(3)}</div>
              </label>

              <label className="block">
                <span className="text-xs text-gray-400">Angular Damping</span>
                <input
                  type="range"
                  min="0"
                  max="0.5"
                  step="0.001"
                  value={obj.physics.angularDamping}
                  onChange={(e) =>
                    updateObject(obj.id, {
                      physics: { ...obj.physics, angularDamping: parseFloat(e.target.value) },
                    })
                  }
                  className="w-full mt-1"
                />
                <div className="text-xs text-gray-500 mt-1">{obj.physics.angularDamping.toFixed(3)}</div>
              </label>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
