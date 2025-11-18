import { RagdollConfig } from '../types';

export const ragdollPresets: Record<string, RagdollConfig> = {
  humanoid: {
    id: 'humanoid',
    name: 'Humanoid',
    parts: [
      // Head
      { id: 'head', name: 'Head', shape: 'circle', size: { x: 30, y: 30 }, offset: { x: 0, y: -80 }, mass: 5 },
      // Torso
      { id: 'torso', name: 'Torso', shape: 'rectangle', size: { x: 40, y: 60 }, offset: { x: 0, y: -30 }, mass: 15 },
      // Pelvis
      { id: 'pelvis', name: 'Pelvis', shape: 'rectangle', size: { x: 35, y: 25 }, offset: { x: 0, y: 10 }, mass: 12 },
      // Arms
      { id: 'upperArmL', name: 'Upper Arm L', shape: 'rectangle', size: { x: 12, y: 35 }, offset: { x: -30, y: -45 }, mass: 3 },
      { id: 'lowerArmL', name: 'Lower Arm L', shape: 'rectangle', size: { x: 10, y: 30 }, offset: { x: -30, y: -5 }, mass: 2 },
      { id: 'upperArmR', name: 'Upper Arm R', shape: 'rectangle', size: { x: 12, y: 35 }, offset: { x: 30, y: -45 }, mass: 3 },
      { id: 'lowerArmR', name: 'Lower Arm R', shape: 'rectangle', size: { x: 10, y: 30 }, offset: { x: 30, y: -5 }, mass: 2 },
      // Legs
      { id: 'upperLegL', name: 'Upper Leg L', shape: 'rectangle', size: { x: 14, y: 40 }, offset: { x: -12, y: 45 }, mass: 5 },
      { id: 'lowerLegL', name: 'Lower Leg L', shape: 'rectangle', size: { x: 12, y: 40 }, offset: { x: -12, y: 90 }, mass: 4 },
      { id: 'upperLegR', name: 'Upper Leg R', shape: 'rectangle', size: { x: 14, y: 40 }, offset: { x: 12, y: 45 }, mass: 5 },
      { id: 'lowerLegR', name: 'Lower Leg R', shape: 'rectangle', size: { x: 12, y: 40 }, offset: { x: 12, y: 90 }, mass: 4 },
    ],
    joints: [
      // Neck
      { bodyA: 'torso', bodyB: 'head', anchorA: { x: 0, y: -30 }, anchorB: { x: 0, y: 15 }, type: 'revolute', stiffness: 0.8, damping: 0.2, minAngle: -0.5, maxAngle: 0.5 },
      // Spine
      { bodyA: 'torso', bodyB: 'pelvis', anchorA: { x: 0, y: 30 }, anchorB: { x: 0, y: -12 }, type: 'revolute', stiffness: 0.9, damping: 0.2, minAngle: -0.3, maxAngle: 0.3 },
      // Shoulders
      { bodyA: 'torso', bodyB: 'upperArmL', anchorA: { x: -20, y: -25 }, anchorB: { x: 0, y: -17 }, type: 'revolute', stiffness: 0.7, damping: 0.1, minAngle: -2.5, maxAngle: 2.5 },
      { bodyA: 'torso', bodyB: 'upperArmR', anchorA: { x: 20, y: -25 }, anchorB: { x: 0, y: -17 }, type: 'revolute', stiffness: 0.7, damping: 0.1, minAngle: -2.5, maxAngle: 2.5 },
      // Elbows
      { bodyA: 'upperArmL', bodyB: 'lowerArmL', anchorA: { x: 0, y: 17 }, anchorB: { x: 0, y: -15 }, type: 'revolute', stiffness: 0.7, damping: 0.1, minAngle: 0, maxAngle: 2.5 },
      { bodyA: 'upperArmR', bodyB: 'lowerArmR', anchorA: { x: 0, y: 17 }, anchorB: { x: 0, y: -15 }, type: 'revolute', stiffness: 0.7, damping: 0.1, minAngle: 0, maxAngle: 2.5 },
      // Hips
      { bodyA: 'pelvis', bodyB: 'upperLegL', anchorA: { x: -10, y: 12 }, anchorB: { x: 0, y: -20 }, type: 'revolute', stiffness: 0.8, damping: 0.15, minAngle: -1.5, maxAngle: 1.0 },
      { bodyA: 'pelvis', bodyB: 'upperLegR', anchorA: { x: 10, y: 12 }, anchorB: { x: 0, y: -20 }, type: 'revolute', stiffness: 0.8, damping: 0.15, minAngle: -1.5, maxAngle: 1.0 },
      // Knees
      { bodyA: 'upperLegL', bodyB: 'lowerLegL', anchorA: { x: 0, y: 20 }, anchorB: { x: 0, y: -20 }, type: 'revolute', stiffness: 0.7, damping: 0.1, minAngle: -2.3, maxAngle: 0 },
      { bodyA: 'upperLegR', bodyB: 'lowerLegR', anchorA: { x: 0, y: 20 }, anchorB: { x: 0, y: -20 }, type: 'revolute', stiffness: 0.7, damping: 0.1, minAngle: -2.3, maxAngle: 0 },
    ],
  },

  ragdollSimple: {
    id: 'ragdollSimple',
    name: 'Simple Ragdoll',
    parts: [
      { id: 'head', name: 'Head', shape: 'circle', size: { x: 25, y: 25 }, offset: { x: 0, y: -60 }, mass: 4 },
      { id: 'body', name: 'Body', shape: 'rectangle', size: { x: 40, y: 70 }, offset: { x: 0, y: 0 }, mass: 20 },
      { id: 'armL', name: 'Arm L', shape: 'rectangle', size: { x: 12, y: 50 }, offset: { x: -35, y: -10 }, mass: 3 },
      { id: 'armR', name: 'Arm R', shape: 'rectangle', size: { x: 12, y: 50 }, offset: { x: 35, y: -10 }, mass: 3 },
      { id: 'legL', name: 'Leg L', shape: 'rectangle', size: { x: 14, y: 60 }, offset: { x: -12, y: 70 }, mass: 5 },
      { id: 'legR', name: 'Leg R', shape: 'rectangle', size: { x: 14, y: 60 }, offset: { x: 12, y: 70 }, mass: 5 },
    ],
    joints: [
      { bodyA: 'body', bodyB: 'head', anchorA: { x: 0, y: -35 }, anchorB: { x: 0, y: 12 }, type: 'revolute', stiffness: 0.7, damping: 0.2 },
      { bodyA: 'body', bodyB: 'armL', anchorA: { x: -20, y: -20 }, anchorB: { x: 0, y: -25 }, type: 'revolute', stiffness: 0.6, damping: 0.1 },
      { bodyA: 'body', bodyB: 'armR', anchorA: { x: 20, y: -20 }, anchorB: { x: 0, y: -25 }, type: 'revolute', stiffness: 0.6, damping: 0.1 },
      { bodyA: 'body', bodyB: 'legL', anchorA: { x: -10, y: 35 }, anchorB: { x: 0, y: -30 }, type: 'revolute', stiffness: 0.7, damping: 0.15 },
      { bodyA: 'body', bodyB: 'legR', anchorA: { x: 10, y: 35 }, anchorB: { x: 0, y: -30 }, type: 'revolute', stiffness: 0.7, damping: 0.15 },
    ],
  },

  quadruped: {
    id: 'quadruped',
    name: 'Quadruped (Dog/Cat)',
    parts: [
      { id: 'head', name: 'Head', shape: 'circle', size: { x: 25, y: 25 }, offset: { x: -60, y: -15 }, mass: 3 },
      { id: 'body', name: 'Body', shape: 'rectangle', size: { x: 80, y: 35 }, offset: { x: 0, y: 0 }, mass: 15 },
      { id: 'frontLegL', name: 'Front Leg L', shape: 'rectangle', size: { x: 10, y: 40 }, offset: { x: -30, y: 35 }, mass: 3 },
      { id: 'frontLegR', name: 'Front Leg R', shape: 'rectangle', size: { x: 10, y: 40 }, offset: { x: -30, y: -35 }, mass: 3 },
      { id: 'backLegL', name: 'Back Leg L', shape: 'rectangle', size: { x: 10, y: 40 }, offset: { x: 30, y: 35 }, mass: 4 },
      { id: 'backLegR', name: 'Back Leg R', shape: 'rectangle', size: { x: 10, y: 40 }, offset: { x: 30, y: -35 }, mass: 4 },
      { id: 'tail', name: 'Tail', shape: 'rectangle', size: { x: 35, y: 8 }, offset: { x: 55, y: 0 }, mass: 1 },
    ],
    joints: [
      { bodyA: 'body', bodyB: 'head', anchorA: { x: -40, y: 0 }, anchorB: { x: 12, y: 0 }, type: 'revolute', stiffness: 0.7, damping: 0.2 },
      { bodyA: 'body', bodyB: 'frontLegL', anchorA: { x: -30, y: 17 }, anchorB: { x: 0, y: -20 }, type: 'revolute', stiffness: 0.6, damping: 0.1 },
      { bodyA: 'body', bodyB: 'frontLegR', anchorA: { x: -30, y: -17 }, anchorB: { x: 0, y: -20 }, type: 'revolute', stiffness: 0.6, damping: 0.1 },
      { bodyA: 'body', bodyB: 'backLegL', anchorA: { x: 30, y: 17 }, anchorB: { x: 0, y: -20 }, type: 'revolute', stiffness: 0.6, damping: 0.1 },
      { bodyA: 'body', bodyB: 'backLegR', anchorA: { x: 30, y: -17 }, anchorB: { x: 0, y: -20 }, type: 'revolute', stiffness: 0.6, damping: 0.1 },
      { bodyA: 'body', bodyB: 'tail', anchorA: { x: 40, y: 0 }, anchorB: { x: -17, y: 0 }, type: 'revolute', stiffness: 0.5, damping: 0.15 },
    ],
  },

  chain: {
    id: 'chain',
    name: 'Chain/Rope',
    parts: Array.from({ length: 8 }, (_, i) => ({
      id: `link${i}`,
      name: `Link ${i + 1}`,
      shape: 'rectangle' as const,
      size: { x: 15, y: 30 },
      offset: { x: 0, y: i * 32 },
      mass: 2,
    })),
    joints: Array.from({ length: 7 }, (_, i) => ({
      bodyA: `link${i}`,
      bodyB: `link${i + 1}`,
      anchorA: { x: 0, y: 15 },
      anchorB: { x: 0, y: -15 },
      type: 'revolute' as const,
      stiffness: 0.8,
      damping: 0.1,
    })),
  },
};
