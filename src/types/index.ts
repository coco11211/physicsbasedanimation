import { Body } from 'matter-js';

export interface Vector2 {
  x: number;
  y: number;
}

export interface Keyframe {
  id: string;
  time: number;
  position: Vector2;
  rotation: number;
  properties?: Record<string, any>;
}

export interface AnimationTrack {
  id: string;
  objectId: string;
  keyframes: Keyframe[];
  interpolation: 'linear' | 'ease' | 'bezier';
}

export interface PhysicsProperties {
  mass: number;
  friction: number;
  restitution: number;
  damping: number;
  angularDamping: number;
  isStatic: boolean;
}

export interface Joint {
  id: string;
  bodyAId: string;
  bodyBId: string;
  type: 'revolute' | 'distance' | 'spring' | 'weld';
  anchorA: Vector2;
  anchorB: Vector2;
  stiffness?: number;
  damping?: number;
  length?: number;
  minAngle?: number;
  maxAngle?: number;
}

export interface IKChain {
  id: string;
  name: string;
  bones: string[]; // IDs of bodies
  target: Vector2;
  iterations: number;
  tolerance: number;
  enabled: boolean;
}

export interface PhysicsObject {
  id: string;
  name: string;
  type: 'rectangle' | 'circle' | 'polygon';
  body: Body | null;
  position: Vector2;
  rotation: number;
  size: Vector2;
  radius?: number;
  vertices?: Vector2[];
  physics: PhysicsProperties;
  color: string;
  layer: number;
  visible: boolean;
  locked: boolean;
}

export interface RagdollConfig {
  id: string;
  name: string;
  parts: {
    id: string;
    name: string;
    shape: 'rectangle' | 'circle';
    size: Vector2;
    offset: Vector2;
    mass: number;
  }[];
  joints: {
    bodyA: string;
    bodyB: string;
    anchorA: Vector2;
    anchorB: Vector2;
    type: 'revolute' | 'distance';
    stiffness: number;
    damping: number;
    minAngle?: number;
    maxAngle?: number;
  }[];
}

export interface Constraint {
  id: string;
  type: 'distance' | 'angle' | 'spring' | 'hinge';
  bodyAId: string;
  bodyBId: string | null;
  anchorA: Vector2;
  anchorB?: Vector2;
  stiffness: number;
  damping: number;
  length?: number;
  minAngle?: number;
  maxAngle?: number;
  restAngle?: number;
}

export interface AnimationState {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  fps: number;
  loop: boolean;
  physicsEnabled: boolean;
  physicsBlend: number; // 0 = full keyframe, 1 = full physics
}

export interface Project {
  name: string;
  objects: PhysicsObject[];
  joints: Joint[];
  constraints: Constraint[];
  ikChains: IKChain[];
  animationTracks: AnimationTrack[];
  animationState: AnimationState;
  selectedObjectIds: string[];
  camera: {
    x: number;
    y: number;
    zoom: number;
  };
}

export type Tool = 'select' | 'move' | 'rotate' | 'create-box' | 'create-circle' | 'create-joint' | 'create-ik';

export interface HistoryState {
  past: Project[];
  present: Project;
  future: Project[];
}
