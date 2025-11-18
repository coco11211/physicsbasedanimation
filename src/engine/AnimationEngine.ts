import { AnimationTrack, Keyframe, Vector2 } from '../types';

export class AnimationEngine {
  /**
   * Evaluate animation track at a specific time
   */
  static evaluateTrack(track: AnimationTrack, time: number): { position: Vector2; rotation: number } | null {
    if (track.keyframes.length === 0) return null;

    // Sort keyframes by time
    const sorted = [...track.keyframes].sort((a, b) => a.time - b.time);

    // If before first keyframe
    if (time <= sorted[0].time) {
      return {
        position: sorted[0].position,
        rotation: sorted[0].rotation,
      };
    }

    // If after last keyframe
    if (time >= sorted[sorted.length - 1].time) {
      const last = sorted[sorted.length - 1];
      return {
        position: last.position,
        rotation: last.rotation,
      };
    }

    // Find surrounding keyframes
    let nextIndex = sorted.findIndex(kf => kf.time > time);
    if (nextIndex === -1) nextIndex = sorted.length - 1;
    const prevIndex = Math.max(0, nextIndex - 1);

    const prev = sorted[prevIndex];
    const next = sorted[nextIndex];

    // Calculate interpolation factor
    const duration = next.time - prev.time;
    const elapsed = time - prev.time;
    let t = duration > 0 ? elapsed / duration : 0;

    // Apply interpolation
    t = this.applyInterpolation(t, track.interpolation);

    return {
      position: this.lerpVector(prev.position, next.position, t),
      rotation: this.lerpAngle(prev.rotation, next.rotation, t),
    };
  }

  /**
   * Apply interpolation curve
   */
  private static applyInterpolation(t: number, type: 'linear' | 'ease' | 'bezier'): number {
    switch (type) {
      case 'linear':
        return t;
      case 'ease':
        return this.easeInOutCubic(t);
      case 'bezier':
        return this.cubicBezier(t, 0.42, 0, 0.58, 1);
      default:
        return t;
    }
  }

  /**
   * Ease in-out cubic interpolation
   */
  private static easeInOutCubic(t: number): number {
    return t < 0.5
      ? 4 * t * t * t
      : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  /**
   * Cubic bezier interpolation
   */
  private static cubicBezier(t: number, p1: number, p2: number, p3: number, p4: number): number {
    const u = 1 - t;
    return u * u * u * p1 + 3 * u * u * t * p2 + 3 * u * t * t * p3 + t * t * t * p4;
  }

  /**
   * Linear interpolation between two vectors
   */
  static lerpVector(a: Vector2, b: Vector2, t: number): Vector2 {
    return {
      x: a.x + (b.x - a.x) * t,
      y: a.y + (b.y - a.y) * t,
    };
  }

  /**
   * Linear interpolation between two angles (handles wrapping)
   */
  static lerpAngle(a: number, b: number, t: number): number {
    // Normalize angles to [-PI, PI]
    const normalize = (angle: number) => {
      while (angle > Math.PI) angle -= 2 * Math.PI;
      while (angle < -Math.PI) angle += 2 * Math.PI;
      return angle;
    };

    a = normalize(a);
    b = normalize(b);

    // Find shortest path
    let delta = b - a;
    if (delta > Math.PI) delta -= 2 * Math.PI;
    if (delta < -Math.PI) delta += 2 * Math.PI;

    return a + delta * t;
  }

  /**
   * Blend between keyframe animation and physics simulation
   */
  static blendWithPhysics(
    keyframePos: Vector2,
    keyframeRot: number,
    physicsPos: Vector2,
    physicsRot: number,
    blendFactor: number
  ): { position: Vector2; rotation: number } {
    return {
      position: this.lerpVector(keyframePos, physicsPos, blendFactor),
      rotation: this.lerpAngle(keyframeRot, physicsRot, blendFactor),
    };
  }

  /**
   * Find or create keyframe at specific time
   */
  static getOrCreateKeyframe(track: AnimationTrack, time: number): Keyframe {
    const existing = track.keyframes.find(kf => Math.abs(kf.time - time) < 0.01);
    if (existing) return existing;

    const newKeyframe: Keyframe = {
      id: `kf_${Date.now()}_${Math.random()}`,
      time,
      position: { x: 0, y: 0 },
      rotation: 0,
    };

    return newKeyframe;
  }

  /**
   * Add keyframe to track
   */
  static addKeyframe(track: AnimationTrack, keyframe: Keyframe): AnimationTrack {
    return {
      ...track,
      keyframes: [...track.keyframes, keyframe].sort((a, b) => a.time - b.time),
    };
  }

  /**
   * Remove keyframe from track
   */
  static removeKeyframe(track: AnimationTrack, keyframeId: string): AnimationTrack {
    return {
      ...track,
      keyframes: track.keyframes.filter(kf => kf.id !== keyframeId),
    };
  }

  /**
   * Update keyframe
   */
  static updateKeyframe(
    track: AnimationTrack,
    keyframeId: string,
    updates: Partial<Keyframe>
  ): AnimationTrack {
    return {
      ...track,
      keyframes: track.keyframes.map(kf =>
        kf.id === keyframeId ? { ...kf, ...updates } : kf
      ).sort((a, b) => a.time - b.time),
    };
  }

  /**
   * Create animation track for object
   */
  static createTrack(objectId: string): AnimationTrack {
    return {
      id: `track_${Date.now()}_${Math.random()}`,
      objectId,
      keyframes: [],
      interpolation: 'ease',
    };
  }

  /**
   * Sample velocity from keyframes (for physics initialization)
   */
  static sampleVelocity(track: AnimationTrack, time: number, dt: number = 0.016): Vector2 {
    const current = this.evaluateTrack(track, time);
    const next = this.evaluateTrack(track, time + dt);

    if (!current || !next) return { x: 0, y: 0 };

    return {
      x: (next.position.x - current.position.x) / dt,
      y: (next.position.y - current.position.y) / dt,
    };
  }
}
