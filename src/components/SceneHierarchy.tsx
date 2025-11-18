import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { ragdollPresets } from '../data/ragdollPresets';
import {
  Layers,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Trash2,
  Plus,
  ChevronRight,
  ChevronDown,
} from 'lucide-react';
import { PhysicsObject, Joint } from '../types';

export const SceneHierarchy: React.FC = () => {
  const {
    objects,
    joints,
    ikChains,
    selectedObjectIds,
    selectObject,
    updateObject,
    deleteObject,
    addObject,
    addJoint,
  } = useStore();

  const [showRagdollMenu, setShowRagdollMenu] = useState(false);
  const [expandedSections, setExpandedSections] = useState({
    objects: true,
    joints: true,
    ikChains: true,
  });

  const handleAddRagdoll = (presetId: string) => {
    const preset = ragdollPresets[presetId];
    if (!preset) return;

    const basePosition = { x: 0, y: 0 };
    const createdObjects: Record<string, string> = {};

    // Create all body parts
    preset.parts.forEach((part) => {
      const newId = `${preset.id}_${part.id}_${Date.now()}`;
      createdObjects[part.id] = newId;

      const obj: PhysicsObject = {
        id: newId,
        name: part.name,
        type: part.shape,
        body: null,
        position: {
          x: basePosition.x + part.offset.x,
          y: basePosition.y + part.offset.y,
        },
        rotation: 0,
        size: part.size,
        radius: part.shape === 'circle' ? part.size.x / 2 : undefined,
        physics: {
          mass: part.mass,
          friction: 0.5,
          restitution: 0.1,
          damping: 0.05,
          angularDamping: 0.1,
          isStatic: false,
        },
        color: `hsl(${Math.random() * 360}, 70%, 60%)`,
        layer: 0,
        visible: true,
        locked: false,
      };

      addObject(obj);
    });

    // Create joints with a delay to ensure bodies are created
    setTimeout(() => {
      preset.joints.forEach((jointDef) => {
        const bodyAId = createdObjects[jointDef.bodyA];
        const bodyBId = createdObjects[jointDef.bodyB];

        if (!bodyAId || !bodyBId) return;

        const joint: Joint = {
          id: `joint_${Date.now()}_${Math.random()}`,
          bodyAId,
          bodyBId,
          type: jointDef.type,
          anchorA: jointDef.anchorA,
          anchorB: jointDef.anchorB,
          stiffness: jointDef.stiffness,
          damping: jointDef.damping,
          minAngle: jointDef.minAngle,
          maxAngle: jointDef.maxAngle,
        };

        addJoint(joint);
      });
    }, 100);

    setShowRagdollMenu(false);
  };

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  return (
    <div className="panel w-80 h-full flex flex-col">
      <div className="panel-header flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Layers size={16} />
          <span>Scene</span>
        </div>

        <div className="relative">
          <button
            onClick={() => setShowRagdollMenu(!showRagdollMenu)}
            className="btn-secondary text-xs flex items-center gap-1"
          >
            <Plus size={14} />
            Ragdoll
          </button>

          {showRagdollMenu && (
            <div className="absolute top-full right-0 mt-1 w-48 panel p-1 z-20">
              {Object.entries(ragdollPresets).map(([id, preset]) => (
                <button
                  key={id}
                  onClick={() => handleAddRagdoll(id)}
                  className="w-full text-left px-3 py-2 rounded text-sm hover:bg-dark-hover transition-colors"
                >
                  {preset.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-custom">
        {/* Objects Section */}
        <div>
          <button
            onClick={() => toggleSection('objects')}
            className="w-full flex items-center gap-2 px-4 py-2 hover:bg-dark-hover text-sm font-medium"
          >
            {expandedSections.objects ? (
              <ChevronDown size={16} />
            ) : (
              <ChevronRight size={16} />
            )}
            <span>Objects ({objects.length})</span>
          </button>

          {expandedSections.objects && (
            <div className="space-y-0.5 px-2 pb-2">
              {objects.map((obj) => {
                const isSelected = selectedObjectIds.includes(obj.id);

                return (
                  <div
                    key={obj.id}
                    onClick={(e) => selectObject(obj.id, e.shiftKey)}
                    className={`
                      flex items-center gap-2 px-2 py-1.5 rounded cursor-pointer group
                      ${isSelected ? 'bg-accent-primary/20 border border-accent-primary' : 'hover:bg-dark-hover border border-transparent'}
                    `}
                  >
                    <div
                      className="w-3 h-3 rounded-sm flex-shrink-0"
                      style={{ backgroundColor: obj.color }}
                    />

                    <div className="flex-1 text-sm truncate">
                      {obj.name}
                    </div>

                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          updateObject(obj.id, { visible: !obj.visible });
                        }}
                        className="btn-icon p-1"
                        title={obj.visible ? 'Hide' : 'Show'}
                      >
                        {obj.visible ? <Eye size={14} /> : <EyeOff size={14} />}
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          updateObject(obj.id, { locked: !obj.locked });
                        }}
                        className="btn-icon p-1"
                        title={obj.locked ? 'Unlock' : 'Lock'}
                      >
                        {obj.locked ? <Lock size={14} /> : <Unlock size={14} />}
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteObject(obj.id);
                        }}
                        className="btn-icon p-1 text-accent-danger"
                        title="Delete"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}

              {objects.length === 0 && (
                <div className="text-center py-4 text-gray-500 text-sm">
                  No objects in scene
                </div>
              )}
            </div>
          )}
        </div>

        {/* Joints Section */}
        <div className="border-t border-dark-border">
          <button
            onClick={() => toggleSection('joints')}
            className="w-full flex items-center gap-2 px-4 py-2 hover:bg-dark-hover text-sm font-medium"
          >
            {expandedSections.joints ? (
              <ChevronDown size={16} />
            ) : (
              <ChevronRight size={16} />
            )}
            <span>Joints ({joints.length})</span>
          </button>

          {expandedSections.joints && (
            <div className="space-y-0.5 px-2 pb-2">
              {joints.map((joint) => {
                const objA = objects.find((o) => o.id === joint.bodyAId);
                const objB = objects.find((o) => o.id === joint.bodyBId);

                return (
                  <div
                    key={joint.id}
                    className="px-2 py-1.5 hover:bg-dark-hover rounded text-sm"
                  >
                    <div className="text-gray-300">
                      {objA?.name || 'Unknown'} ↔ {objB?.name || 'Unknown'}
                    </div>
                    <div className="text-xs text-gray-500">
                      {joint.type}
                    </div>
                  </div>
                );
              })}

              {joints.length === 0 && (
                <div className="text-center py-4 text-gray-500 text-sm">
                  No joints in scene
                </div>
              )}
            </div>
          )}
        </div>

        {/* IK Chains Section */}
        <div className="border-t border-dark-border">
          <button
            onClick={() => toggleSection('ikChains')}
            className="w-full flex items-center gap-2 px-4 py-2 hover:bg-dark-hover text-sm font-medium"
          >
            {expandedSections.ikChains ? (
              <ChevronDown size={16} />
            ) : (
              <ChevronRight size={16} />
            )}
            <span>IK Chains ({ikChains.length})</span>
          </button>

          {expandedSections.ikChains && (
            <div className="space-y-0.5 px-2 pb-2">
              {ikChains.map((chain) => (
                <div
                  key={chain.id}
                  className="px-2 py-1.5 hover:bg-dark-hover rounded text-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-gray-300">{chain.name}</span>
                    <label className="flex items-center gap-1 text-xs">
                      <input
                        type="checkbox"
                        checked={chain.enabled}
                        onChange={(e) =>
                          useStore.getState().updateIKChain(chain.id, {
                            enabled: e.target.checked,
                          })
                        }
                      />
                      <span className="text-gray-500">Enabled</span>
                    </label>
                  </div>
                  <div className="text-xs text-gray-500">
                    {chain.bones.length} bones
                  </div>
                </div>
              ))}

              {ikChains.length === 0 && (
                <div className="text-center py-4 text-gray-500 text-sm">
                  No IK chains in scene
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
