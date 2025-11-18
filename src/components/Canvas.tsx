import React, { useRef, useEffect, useState } from 'react';
import { useStore } from '../store/useStore';
import { PhysicsEngine } from '../engine/PhysicsEngine';
import { AnimationEngine } from '../engine/AnimationEngine';
import { IKSolver } from '../engine/IKSolver';
import { Vector2 } from '../types';

const physicsEngine = new PhysicsEngine();

export const Canvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<Vector2>({ x: 0, y: 0 });

  const {
    objects,
    joints,
    ikChains,
    animationTracks,
    animationState,
    selectedObjectIds,
    hoveredObjectId,
    camera,
    tool,
    showGrid,
    updateObject,
    updateCamera,
    setHoveredObject,
    selectObject,
    clearSelection,
    addObject,
  } = useStore();

  // Initialize physics bodies
  useEffect(() => {
    physicsEngine.clear();
    objects.forEach((obj) => {
      if (!obj.body) {
        const body = physicsEngine.createBody(obj);
        updateObject(obj.id, { body });
      }
    });

    joints.forEach((joint) => {
      physicsEngine.createJoint(joint);
    });
  }, [objects.length, joints.length]);

  // Animation loop
  useEffect(() => {
    let animationFrameId: number;
    let lastTime = performance.now();

    const animate = (currentTime: number) => {
      const delta = currentTime - lastTime;
      lastTime = currentTime;

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (!canvas || !ctx) return;

      // Clear canvas
      ctx.fillStyle = '#0a0a0a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Apply camera transform
      ctx.save();
      ctx.translate(canvas.width / 2 + camera.x, canvas.height / 2 + camera.y);
      ctx.scale(camera.zoom, camera.zoom);

      // Draw grid
      if (showGrid) {
        drawGrid(ctx, camera.zoom);
      }

      // Update physics if playing
      if (animationState.isPlaying) {
        if (animationState.physicsEnabled) {
          physicsEngine.update(delta / (1000 / 60));
        }

        // Update animation time
        const newTime = animationState.currentTime + delta / 1000;
        const time = animationState.loop
          ? newTime % animationState.duration
          : Math.min(newTime, animationState.duration);

        useStore.setState((state) => ({
          animationState: { ...state.animationState, currentTime: time },
        }));
      }

      // Apply IK
      ikChains.forEach((chain) => {
        if (!chain.enabled || chain.bones.length < 2) return;

        const boneObjects = chain.bones.map((id) => objects.find((obj) => obj.id === id)).filter(Boolean);
        if (boneObjects.length < 2) return;

        const positions = boneObjects.map((obj) => obj!.position);
        const lengths = boneObjects.slice(0, -1).map((obj, i) => {
          const next = boneObjects[i + 1]!;
          return Math.hypot(next.position.x - obj!.position.x, next.position.y - obj!.position.y);
        });

        const solved = IKSolver.solveFABRIK(positions, chain.target, lengths, chain.iterations, chain.tolerance);

        solved.forEach((pos, i) => {
          if (boneObjects[i]) {
            physicsEngine.setBodyPosition(boneObjects[i]!.id, pos);
          }
        });
      });

      // Blend animation with physics
      objects.forEach((obj) => {
        const track = animationTracks.find((t) => t.objectId === obj.id);

        if (track && animationState.isPlaying) {
          const animResult = AnimationEngine.evaluateTrack(track, animationState.currentTime);

          if (animResult) {
            const physicsPos = physicsEngine.getBodyPosition(obj.id) || obj.position;
            const physicsRot = physicsEngine.getBodyRotation(obj.id) || obj.rotation;

            const blended = AnimationEngine.blendWithPhysics(
              animResult.position,
              animResult.rotation,
              physicsPos,
              physicsRot,
              animationState.physicsBlend
            );

            physicsEngine.setBodyPosition(obj.id, blended.position);
            physicsEngine.setBodyRotation(obj.id, blended.rotation);

            updateObject(obj.id, {
              position: blended.position,
              rotation: blended.rotation,
            });
          }
        } else {
          // Update from physics
          const physicsPos = physicsEngine.getBodyPosition(obj.id);
          const physicsRot = physicsEngine.getBodyRotation(obj.id);

          if (physicsPos && physicsRot !== null) {
            updateObject(obj.id, {
              position: physicsPos,
              rotation: physicsRot,
            });
          }
        }
      });

      // Draw joints
      joints.forEach((joint) => {
        const objA = objects.find((o) => o.id === joint.bodyAId);
        const objB = objects.find((o) => o.id === joint.bodyBId);

        if (objA && objB) {
          drawJoint(ctx, objA.position, objB.position, joint.anchorA, joint.anchorB);
        }
      });

      // Draw objects
      objects.forEach((obj) => {
        if (!obj.visible) return;

        const isSelected = selectedObjectIds.includes(obj.id);
        const isHovered = hoveredObjectId === obj.id;

        drawObject(ctx, obj, isSelected, isHovered);
      });

      // Draw IK targets
      ikChains.forEach((chain) => {
        if (chain.enabled) {
          drawIKTarget(ctx, chain.target);
        }
      });

      ctx.restore();

      animationFrameId = requestAnimationFrame(animate);
    };

    animationFrameId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [objects, joints, ikChains, animationTracks, animationState, selectedObjectIds, hoveredObjectId, camera, showGrid]);

  // Handle canvas resize
  useEffect(() => {
    const handleResize = () => {
      if (canvasRef.current) {
        canvasRef.current.width = canvasRef.current.offsetWidth;
        canvasRef.current.height = canvasRef.current.offsetHeight;
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Mouse handlers
  const screenToWorld = (screenX: number, screenY: number): Vector2 => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    return {
      x: (screenX - canvas.width / 2 - camera.x) / camera.zoom,
      y: (screenY - canvas.height / 2 - camera.y) / camera.zoom,
    };
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const worldPos = screenToWorld(x, y);

    setDragStart(worldPos);
    setIsDragging(true);

    if (tool === 'select') {
      const clickedObj = findObjectAtPosition(worldPos);
      if (clickedObj) {
        selectObject(clickedObj.id, e.shiftKey);
      } else {
        clearSelection();
      }
    } else if (tool === 'create-box') {
      const newObj = createBox(worldPos);
      addObject(newObj);
    } else if (tool === 'create-circle') {
      const newObj = createCircle(worldPos);
      addObject(newObj);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const worldPos = screenToWorld(x, y);

    if (isDragging) {
      if (tool === 'move' && selectedObjectIds.length > 0) {
        const delta = {
          x: worldPos.x - dragStart.x,
          y: worldPos.y - dragStart.y,
        };

        selectedObjectIds.forEach((id) => {
          const obj = objects.find((o) => o.id === id);
          if (obj) {
            const newPos = {
              x: obj.position.x + delta.x,
              y: obj.position.y + delta.y,
            };
            physicsEngine.setBodyPosition(id, newPos);
            updateObject(id, { position: newPos });
          }
        });

        setDragStart(worldPos);
      } else if (e.buttons === 4 || (e.buttons === 1 && e.altKey)) {
        // Pan with middle mouse or Alt+drag
        const delta = {
          x: (e.movementX),
          y: (e.movementY),
        };
        updateCamera({ x: camera.x + delta.x, y: camera.y + delta.y });
      }
    } else {
      // Update hover
      const hoveredObj = findObjectAtPosition(worldPos);
      setHoveredObject(hoveredObj?.id || null);
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    const newZoom = Math.max(0.1, Math.min(5, camera.zoom * delta));
    updateCamera({ zoom: newZoom });
  };

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full cursor-crosshair"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onWheel={handleWheel}
    />
  );
};

// Helper functions
function drawGrid(ctx: CanvasRenderingContext2D, zoom: number) {
  const gridSize = 50;
  const gridCount = 100;

  ctx.strokeStyle = '#1a1a1a';
  ctx.lineWidth = 1 / zoom;

  for (let i = -gridCount; i <= gridCount; i++) {
    ctx.beginPath();
    ctx.moveTo(i * gridSize, -gridCount * gridSize);
    ctx.lineTo(i * gridSize, gridCount * gridSize);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-gridCount * gridSize, i * gridSize);
    ctx.lineTo(gridCount * gridSize, i * gridSize);
    ctx.stroke();
  }

  // Draw axes
  ctx.strokeStyle = '#2a2a2a';
  ctx.lineWidth = 2 / zoom;
  ctx.beginPath();
  ctx.moveTo(0, -gridCount * gridSize);
  ctx.lineTo(0, gridCount * gridSize);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-gridCount * gridSize, 0);
  ctx.lineTo(gridCount * gridSize, 0);
  ctx.stroke();
}

function drawObject(
  ctx: CanvasRenderingContext2D,
  obj: any,
  isSelected: boolean,
  isHovered: boolean
) {
  ctx.save();
  ctx.translate(obj.position.x, obj.position.y);
  ctx.rotate(obj.rotation);

  // Draw shape
  ctx.fillStyle = obj.color;
  ctx.strokeStyle = isSelected ? '#3b82f6' : isHovered ? '#8b5cf6' : '#2a2a2a';
  ctx.lineWidth = isSelected ? 3 : isHovered ? 2 : 1;

  if (obj.type === 'circle') {
    ctx.beginPath();
    ctx.arc(0, 0, obj.radius || obj.size.x / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.fillRect(-obj.size.x / 2, -obj.size.y / 2, obj.size.x, obj.size.y);
    ctx.strokeRect(-obj.size.x / 2, -obj.size.y / 2, obj.size.x, obj.size.y);
  }

  ctx.restore();
}

function drawJoint(
  ctx: CanvasRenderingContext2D,
  posA: Vector2,
  posB: Vector2,
  anchorA: Vector2,
  anchorB: Vector2
) {
  ctx.strokeStyle = '#8b5cf6';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(posA.x + anchorA.x, posA.y + anchorA.y);
  ctx.lineTo(posB.x + anchorB.x, posB.y + anchorB.y);
  ctx.stroke();

  // Draw joint points
  ctx.fillStyle = '#8b5cf6';
  ctx.beginPath();
  ctx.arc(posA.x + anchorA.x, posA.y + anchorA.y, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(posB.x + anchorB.x, posB.y + anchorB.y, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawIKTarget(ctx: CanvasRenderingContext2D, target: Vector2) {
  ctx.strokeStyle = '#10b981';
  ctx.fillStyle = '#10b98133';
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.arc(target.x, target.y, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Draw crosshair
  ctx.beginPath();
  ctx.moveTo(target.x - 12, target.y);
  ctx.lineTo(target.x + 12, target.y);
  ctx.moveTo(target.x, target.y - 12);
  ctx.lineTo(target.x, target.y + 12);
  ctx.stroke();
}

function findObjectAtPosition(pos: Vector2): any {
  const objects = useStore.getState().objects;

  for (let i = objects.length - 1; i >= 0; i--) {
    const obj = objects[i];
    if (!obj.visible) continue;

    if (obj.type === 'circle') {
      const radius = obj.radius || obj.size.x / 2;
      const dist = Math.hypot(pos.x - obj.position.x, pos.y - obj.position.y);
      if (dist <= radius) return obj;
    } else {
      const halfWidth = obj.size.x / 2;
      const halfHeight = obj.size.y / 2;

      // Simple AABB check (not accounting for rotation)
      if (
        pos.x >= obj.position.x - halfWidth &&
        pos.x <= obj.position.x + halfWidth &&
        pos.y >= obj.position.y - halfHeight &&
        pos.y <= obj.position.y + halfHeight
      ) {
        return obj;
      }
    }
  }

  return null;
}

function createBox(pos: Vector2) {
  return {
    id: `obj_${Date.now()}`,
    name: 'Rectangle',
    type: 'rectangle' as const,
    body: null,
    position: pos,
    rotation: 0,
    size: { x: 60, y: 60 },
    physics: {
      mass: 10,
      friction: 0.5,
      restitution: 0.3,
      damping: 0.01,
      angularDamping: 0.05,
      isStatic: false,
    },
    color: '#3b82f6',
    layer: 0,
    visible: true,
    locked: false,
  };
}

function createCircle(pos: Vector2) {
  return {
    id: `obj_${Date.now()}`,
    name: 'Circle',
    type: 'circle' as const,
    body: null,
    position: pos,
    rotation: 0,
    size: { x: 50, y: 50 },
    radius: 25,
    physics: {
      mass: 10,
      friction: 0.5,
      restitution: 0.5,
      damping: 0.01,
      angularDamping: 0.05,
      isStatic: false,
    },
    color: '#8b5cf6',
    layer: 0,
    visible: true,
    locked: false,
  };
}
