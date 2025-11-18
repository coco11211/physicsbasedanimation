import { create } from 'zustand';
import { Project, PhysicsObject, Tool, AnimationState, Joint, Constraint, IKChain, AnimationTrack } from '../types';

interface StoreState extends Project {
  // UI State
  tool: Tool;
  hoveredObjectId: string | null;
  isPanning: boolean;
  showGrid: boolean;
  snapToGrid: boolean;
  gridSize: number;

  // History
  history: {
    past: Partial<Project>[];
    future: Partial<Project>[];
  };

  // Actions
  setTool: (tool: Tool) => void;
  addObject: (object: PhysicsObject) => void;
  updateObject: (id: string, updates: Partial<PhysicsObject>) => void;
  deleteObject: (id: string) => void;
  selectObject: (id: string, multi?: boolean) => void;
  clearSelection: () => void;
  setHoveredObject: (id: string | null) => void;

  // Joint actions
  addJoint: (joint: Joint) => void;
  updateJoint: (id: string, updates: Partial<Joint>) => void;
  deleteJoint: (id: string) => void;

  // Constraint actions
  addConstraint: (constraint: Constraint) => void;
  updateConstraint: (id: string, updates: Partial<Constraint>) => void;
  deleteConstraint: (id: string) => void;

  // IK actions
  addIKChain: (chain: IKChain) => void;
  updateIKChain: (id: string, updates: Partial<IKChain>) => void;
  deleteIKChain: (id: string) => void;

  // Animation actions
  addAnimationTrack: (track: AnimationTrack) => void;
  updateAnimationTrack: (id: string, updates: Partial<AnimationTrack>) => void;
  deleteAnimationTrack: (id: string) => void;
  updateAnimationState: (updates: Partial<AnimationState>) => void;

  // Camera actions
  updateCamera: (updates: { x?: number; y?: number; zoom?: number }) => void;

  // Project actions
  loadProject: (project: Project) => void;
  resetProject: () => void;

  // History actions
  undo: () => void;
  redo: () => void;
  saveHistory: () => void;
}

const defaultAnimationState: AnimationState = {
  isPlaying: false,
  currentTime: 0,
  duration: 10,
  fps: 60,
  loop: true,
  physicsEnabled: true,
  physicsBlend: 0.5,
};

const defaultProject: Project = {
  name: 'New Project',
  objects: [],
  joints: [],
  constraints: [],
  ikChains: [],
  animationTracks: [],
  animationState: defaultAnimationState,
  selectedObjectIds: [],
  camera: {
    x: 0,
    y: 0,
    zoom: 1,
  },
};

export const useStore = create<StoreState>((set, get) => ({
  ...defaultProject,
  tool: 'select',
  hoveredObjectId: null,
  isPanning: false,
  showGrid: true,
  snapToGrid: false,
  gridSize: 20,
  history: {
    past: [],
    future: [],
  },

  setTool: (tool) => set({ tool }),

  addObject: (object) => {
    get().saveHistory();
    set((state) => ({
      objects: [...state.objects, object],
    }));
  },

  updateObject: (id, updates) => {
    set((state) => ({
      objects: state.objects.map((obj) =>
        obj.id === id ? { ...obj, ...updates } : obj
      ),
    }));
  },

  deleteObject: (id) => {
    get().saveHistory();
    set((state) => ({
      objects: state.objects.filter((obj) => obj.id !== id),
      selectedObjectIds: state.selectedObjectIds.filter((selectedId) => selectedId !== id),
      joints: state.joints.filter((joint) => joint.bodyAId !== id && joint.bodyBId !== id),
      constraints: state.constraints.filter((c) => c.bodyAId !== id && c.bodyBId !== id),
    }));
  },

  selectObject: (id, multi = false) => {
    set((state) => {
      if (multi) {
        const isSelected = state.selectedObjectIds.includes(id);
        return {
          selectedObjectIds: isSelected
            ? state.selectedObjectIds.filter((selectedId) => selectedId !== id)
            : [...state.selectedObjectIds, id],
        };
      }
      return { selectedObjectIds: [id] };
    });
  },

  clearSelection: () => set({ selectedObjectIds: [] }),

  setHoveredObject: (id) => set({ hoveredObjectId: id }),

  addJoint: (joint) => {
    get().saveHistory();
    set((state) => ({
      joints: [...state.joints, joint],
    }));
  },

  updateJoint: (id, updates) => {
    set((state) => ({
      joints: state.joints.map((joint) =>
        joint.id === id ? { ...joint, ...updates } : joint
      ),
    }));
  },

  deleteJoint: (id) => {
    get().saveHistory();
    set((state) => ({
      joints: state.joints.filter((joint) => joint.id !== id),
    }));
  },

  addConstraint: (constraint) => {
    get().saveHistory();
    set((state) => ({
      constraints: [...state.constraints, constraint],
    }));
  },

  updateConstraint: (id, updates) => {
    set((state) => ({
      constraints: state.constraints.map((c) =>
        c.id === id ? { ...c, ...updates } : c
      ),
    }));
  },

  deleteConstraint: (id) => {
    get().saveHistory();
    set((state) => ({
      constraints: state.constraints.filter((c) => c.id !== id),
    }));
  },

  addIKChain: (chain) => {
    get().saveHistory();
    set((state) => ({
      ikChains: [...state.ikChains, chain],
    }));
  },

  updateIKChain: (id, updates) => {
    set((state) => ({
      ikChains: state.ikChains.map((chain) =>
        chain.id === id ? { ...chain, ...updates } : chain
      ),
    }));
  },

  deleteIKChain: (id) => {
    get().saveHistory();
    set((state) => ({
      ikChains: state.ikChains.filter((chain) => chain.id !== id),
    }));
  },

  addAnimationTrack: (track) => {
    get().saveHistory();
    set((state) => ({
      animationTracks: [...state.animationTracks, track],
    }));
  },

  updateAnimationTrack: (id, updates) => {
    set((state) => ({
      animationTracks: state.animationTracks.map((track) =>
        track.id === id ? { ...track, ...updates } : track
      ),
    }));
  },

  deleteAnimationTrack: (id) => {
    get().saveHistory();
    set((state) => ({
      animationTracks: state.animationTracks.filter((track) => track.id !== id),
    }));
  },

  updateAnimationState: (updates) => {
    set((state) => ({
      animationState: { ...state.animationState, ...updates },
    }));
  },

  updateCamera: (updates) => {
    set((state) => ({
      camera: { ...state.camera, ...updates },
    }));
  },

  loadProject: (project) => {
    set({
      ...project,
      history: { past: [], future: [] },
    });
  },

  resetProject: () => {
    set({
      ...defaultProject,
      history: { past: [], future: [] },
    });
  },

  saveHistory: () => {
    const state = get();
    const snapshot: Partial<Project> = {
      objects: JSON.parse(JSON.stringify(state.objects)),
      joints: JSON.parse(JSON.stringify(state.joints)),
      constraints: JSON.parse(JSON.stringify(state.constraints)),
      ikChains: JSON.parse(JSON.stringify(state.ikChains)),
      animationTracks: JSON.parse(JSON.stringify(state.animationTracks)),
    };

    set((state) => ({
      history: {
        past: [...state.history.past.slice(-49), snapshot],
        future: [],
      },
    }));
  },

  undo: () => {
    const state = get();
    if (state.history.past.length === 0) return;

    const previous = state.history.past[state.history.past.length - 1];
    const current: Partial<Project> = {
      objects: state.objects,
      joints: state.joints,
      constraints: state.constraints,
      ikChains: state.ikChains,
      animationTracks: state.animationTracks,
    };

    set({
      ...previous,
      history: {
        past: state.history.past.slice(0, -1),
        future: [current, ...state.history.future],
      },
    });
  },

  redo: () => {
    const state = get();
    if (state.history.future.length === 0) return;

    const next = state.history.future[0];
    const current: Partial<Project> = {
      objects: state.objects,
      joints: state.joints,
      constraints: state.constraints,
      ikChains: state.ikChains,
      animationTracks: state.animationTracks,
    };

    set({
      ...next,
      history: {
        past: [...state.history.past, current],
        future: state.history.future.slice(1),
      },
    });
  },
}));
