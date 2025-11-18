import { Vector2 } from '../types';

export class IKSolver {
  /**
   * FABRIK (Forward And Backward Reaching Inverse Kinematics) Algorithm
   */
  static solveFABRIK(
    bones: Vector2[],
    target: Vector2,
    lengths: number[],
    iterations: number = 10,
    tolerance: number = 0.01
  ): Vector2[] {
    if (bones.length < 2) return bones;

    const result = [...bones];
    const origin = { ...bones[0] };

    for (let iter = 0; iter < iterations; iter++) {
      // Check if we're close enough to the target
      const distance = this.distance(result[result.length - 1], target);
      if (distance < tolerance) break;

      // Backward reaching: Start from the end effector and move towards the base
      result[result.length - 1] = { ...target };
      for (let i = result.length - 2; i >= 0; i--) {
        const direction = this.normalize(
          this.subtract(result[i], result[i + 1])
        );
        result[i] = this.add(result[i + 1], this.scale(direction, lengths[i]));
      }

      // Forward reaching: Start from the base and move towards the end effector
      result[0] = { ...origin };
      for (let i = 0; i < result.length - 1; i++) {
        const direction = this.normalize(
          this.subtract(result[i + 1], result[i])
        );
        result[i + 1] = this.add(result[i], this.scale(direction, lengths[i]));
      }
    }

    return result;
  }

  /**
   * Two-bone IK solver (optimized for legs/arms)
   */
  static solveTwoBoneIK(
    origin: Vector2,
    _mid: Vector2,
    target: Vector2,
    length1: number,
    length2: number,
    flip: boolean = false
  ): { mid: Vector2; end: Vector2 } {
    const totalLength = length1 + length2;
    const targetDistance = this.distance(origin, target);

    // If target is unreachable, extend fully towards it
    if (targetDistance >= totalLength) {
      const direction = this.normalize(this.subtract(target, origin));
      const newMid = this.add(origin, this.scale(direction, length1));
      return { mid: newMid, end: target };
    }

    // If target is too close, use minimum configuration
    if (targetDistance < Math.abs(length1 - length2)) {
      const direction = this.normalize(this.subtract(target, origin));
      const newMid = this.add(origin, this.scale(direction, length1));
      return { mid: newMid, end: target };
    }

    // Use law of cosines to find the angle at the origin
    const cosAngle1 =
      (length1 * length1 + targetDistance * targetDistance - length2 * length2) /
      (2 * length1 * targetDistance);

    const angle1 = Math.acos(Math.max(-1, Math.min(1, cosAngle1)));

    // Calculate the direction to target
    const toTarget = this.subtract(target, origin);
    const baseAngle = Math.atan2(toTarget.y, toTarget.x);

    // Apply the angle (flip for different elbow directions)
    const midAngle = baseAngle + (flip ? -angle1 : angle1);

    const newMid = {
      x: origin.x + Math.cos(midAngle) * length1,
      y: origin.y + Math.sin(midAngle) * length1,
    };

    return { mid: newMid, end: target };
  }

  /**
   * CCD (Cyclic Coordinate Descent) IK Solver
   */
  static solveCCD(
    bones: Vector2[],
    target: Vector2,
    iterations: number = 10,
    tolerance: number = 0.01
  ): Vector2[] {
    const result = [...bones];

    for (let iter = 0; iter < iterations; iter++) {
      const endEffector = result[result.length - 1];
      const distance = this.distance(endEffector, target);

      if (distance < tolerance) break;

      // Work backwards from the end
      for (let i = result.length - 2; i >= 0; i--) {
        const joint = result[i];
        const toEnd = this.subtract(result[result.length - 1], joint);
        const toTarget = this.subtract(target, joint);

        const angleToEnd = Math.atan2(toEnd.y, toEnd.x);
        const angleToTarget = Math.atan2(toTarget.y, toTarget.x);

        let deltaAngle = angleToTarget - angleToEnd;

        // Normalize angle to [-PI, PI]
        while (deltaAngle > Math.PI) deltaAngle -= 2 * Math.PI;
        while (deltaAngle < -Math.PI) deltaAngle += 2 * Math.PI;

        // Rotate all bones after this joint
        for (let j = i + 1; j < result.length; j++) {
          const offset = this.subtract(result[j], joint);
          const rotated = this.rotate(offset, deltaAngle);
          result[j] = this.add(joint, rotated);
        }
      }
    }

    return result;
  }

  // Vector utility functions
  private static add(a: Vector2, b: Vector2): Vector2 {
    return { x: a.x + b.x, y: a.y + b.y };
  }

  private static subtract(a: Vector2, b: Vector2): Vector2 {
    return { x: a.x - b.x, y: a.y - b.y };
  }

  private static scale(v: Vector2, s: number): Vector2 {
    return { x: v.x * s, y: v.y * s };
  }

  private static distance(a: Vector2, b: Vector2): number {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  private static magnitude(v: Vector2): number {
    return Math.sqrt(v.x * v.x + v.y * v.y);
  }

  private static normalize(v: Vector2): Vector2 {
    const mag = this.magnitude(v);
    if (mag === 0) return { x: 0, y: 0 };
    return { x: v.x / mag, y: v.y / mag };
  }

  private static rotate(v: Vector2, angle: number): Vector2 {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    return {
      x: v.x * cos - v.y * sin,
      y: v.x * sin + v.y * cos,
    };
  }
}
