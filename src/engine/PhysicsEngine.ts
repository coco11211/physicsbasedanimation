import Matter from 'matter-js';
import { PhysicsObject, Joint, Vector2 } from '../types';

export class PhysicsEngine {
  private engine: Matter.Engine;
  private world: Matter.World;
  private runner: Matter.Runner | null = null;
  private bodyMap: Map<string, Matter.Body> = new Map();
  private constraintMap: Map<string, Matter.Constraint> = new Map();

  constructor() {
    this.engine = Matter.Engine.create({
      gravity: { x: 0, y: 1, scale: 0.001 },
    });
    this.world = this.engine.world;
    this.world.gravity.y = 0; // Start with no gravity
  }

  start() {
    if (!this.runner) {
      this.runner = Matter.Runner.create();
      Matter.Runner.run(this.runner, this.engine);
    }
  }

  stop() {
    if (this.runner) {
      Matter.Runner.stop(this.runner);
      this.runner = null;
    }
  }

  update(delta: number = 16.67) {
    Matter.Engine.update(this.engine, delta);
  }

  setGravity(x: number, y: number) {
    this.world.gravity.x = x;
    this.world.gravity.y = y;
  }

  createBody(obj: PhysicsObject): Matter.Body {
    let body: Matter.Body;

    const options: Matter.IBodyDefinition = {
      isStatic: obj.physics.isStatic,
      friction: obj.physics.friction,
      restitution: obj.physics.restitution,
      density: obj.physics.mass / (obj.size.x * obj.size.y),
      frictionAir: obj.physics.damping,
      angle: obj.rotation,
    };

    switch (obj.type) {
      case 'rectangle':
        body = Matter.Bodies.rectangle(
          obj.position.x,
          obj.position.y,
          obj.size.x,
          obj.size.y,
          options
        );
        break;
      case 'circle':
        body = Matter.Bodies.circle(
          obj.position.x,
          obj.position.y,
          obj.radius || obj.size.x / 2,
          options
        );
        break;
      case 'polygon':
        if (obj.vertices && obj.vertices.length > 2) {
          body = Matter.Bodies.fromVertices(
            obj.position.x,
            obj.position.y,
            [obj.vertices.map(v => ({ x: v.x, y: v.y }))],
            options
          );
        } else {
          body = Matter.Bodies.rectangle(
            obj.position.x,
            obj.position.y,
            obj.size.x,
            obj.size.y,
            options
          );
        }
        break;
      default:
        body = Matter.Bodies.rectangle(
          obj.position.x,
          obj.position.y,
          obj.size.x,
          obj.size.y,
          options
        );
    }

    body.label = obj.id;
    Matter.World.add(this.world, body);
    this.bodyMap.set(obj.id, body);

    return body;
  }

  updateBody(obj: PhysicsObject) {
    const body = this.bodyMap.get(obj.id);
    if (!body) return;

    Matter.Body.set(body, {
      isStatic: obj.physics.isStatic,
      friction: obj.physics.friction,
      restitution: obj.physics.restitution,
      frictionAir: obj.physics.damping,
    });

    Matter.Body.setDensity(body, obj.physics.mass / (obj.size.x * obj.size.y));
    Matter.Body.setAngularVelocity(body, body.angularVelocity * (1 - obj.physics.angularDamping));
  }

  removeBody(id: string) {
    const body = this.bodyMap.get(id);
    if (body) {
      Matter.World.remove(this.world, body);
      this.bodyMap.delete(id);
    }
  }

  getBodyPosition(id: string): Vector2 | null {
    const body = this.bodyMap.get(id);
    if (!body) return null;
    return { x: body.position.x, y: body.position.y };
  }

  getBodyRotation(id: string): number | null {
    const body = this.bodyMap.get(id);
    if (!body) return null;
    return body.angle;
  }

  setBodyPosition(id: string, position: Vector2) {
    const body = this.bodyMap.get(id);
    if (body) {
      Matter.Body.setPosition(body, position);
    }
  }

  setBodyRotation(id: string, angle: number) {
    const body = this.bodyMap.get(id);
    if (body) {
      Matter.Body.setAngle(body, angle);
    }
  }

  setBodyVelocity(id: string, velocity: Vector2) {
    const body = this.bodyMap.get(id);
    if (body) {
      Matter.Body.setVelocity(body, velocity);
    }
  }

  applyForce(id: string, force: Vector2, point?: Vector2) {
    const body = this.bodyMap.get(id);
    if (body) {
      const applyPoint = point || body.position;
      Matter.Body.applyForce(body, applyPoint, force);
    }
  }

  createJoint(joint: Joint): Matter.Constraint | null {
    const bodyA = this.bodyMap.get(joint.bodyAId);
    const bodyB = this.bodyMap.get(joint.bodyBId);

    if (!bodyA || !bodyB) return null;

    let constraint: Matter.Constraint;

    const options: Matter.IConstraintDefinition = {
      bodyA,
      bodyB,
      pointA: joint.anchorA,
      pointB: joint.anchorB,
      stiffness: joint.stiffness || 0.7,
      damping: joint.damping || 0.1,
    };

    switch (joint.type) {
      case 'revolute':
        constraint = Matter.Constraint.create({
          ...options,
          length: 0,
          stiffness: 1,
        });
        break;
      case 'distance':
        constraint = Matter.Constraint.create({
          ...options,
          length: joint.length || Matter.Vector.magnitude(
            Matter.Vector.sub(
              Matter.Vector.add(bodyA.position, joint.anchorA),
              Matter.Vector.add(bodyB.position, joint.anchorB)
            )
          ),
        });
        break;
      case 'spring':
        constraint = Matter.Constraint.create({
          ...options,
          stiffness: joint.stiffness || 0.5,
        });
        break;
      case 'weld':
        constraint = Matter.Constraint.create({
          ...options,
          length: 0,
          stiffness: 1,
          damping: 0.5,
        });
        break;
      default:
        constraint = Matter.Constraint.create(options);
    }

    Matter.World.add(this.world, constraint);
    this.constraintMap.set(joint.id, constraint);

    return constraint;
  }

  removeJoint(id: string) {
    const constraint = this.constraintMap.get(id);
    if (constraint) {
      Matter.World.remove(this.world, constraint);
      this.constraintMap.delete(id);
    }
  }

  clear() {
    Matter.World.clear(this.world, false);
    this.bodyMap.clear();
    this.constraintMap.clear();
  }

  getBody(id: string): Matter.Body | undefined {
    return this.bodyMap.get(id);
  }

  getAllBodies(): Matter.Body[] {
    return Array.from(this.bodyMap.values());
  }
}
