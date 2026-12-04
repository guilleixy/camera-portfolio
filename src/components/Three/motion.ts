/**
 * Deterministic motion curves for the camera animations.
 *
 * Everything here is a pure function of elapsed time: no velocities are
 * integrated frame by frame, so the same trigger always produces exactly the
 * same motion regardless of frame rate. "Physics" is faked with closed-form
 * shapes (gravity parabolas, decaying bounces against a stop).
 */

export const clamp01 = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t);

export const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;
export const easeOutQuad = (t: number) => 1 - (1 - t) * (1 - t);

/**
 * Something released with an initial push (`kick`, 0-1) that then keeps
 * accelerating, like a spring-loaded door or a card falling out: a mix of
 * linear (initial velocity) and quadratic (gravity) motion.
 */
export const kickAndFall = (t: number, kick: number) =>
  kick * t + (1 - kick) * t * t;

/**
 * Height of an object bouncing against a stop after an impact, at `tau`
 * seconds after it. The first arc lasts `duration` seconds and peaks at
 * `height`; each following arc keeps `restitution` of the velocity, so it is
 * shorter and lower, like a real bounce. Returns 0 once it has settled.
 */
export function bounce(
  tau: number,
  height: number,
  duration: number,
  restitution = 0.4,
  arcs = 3,
): number {
  if (tau <= 0) return 0;
  let h = height;
  let d = duration;
  for (let i = 0; i < arcs; i++) {
    if (tau < d) {
      const x = tau / d;
      return 4 * h * x * (1 - x);
    }
    tau -= d;
    h *= restitution * restitution;
    d *= restitution;
  }
  return 0;
}

/** A timed tween: where a property started, where it goes and when. */
export type Tween = { from: number; to: number; start: number };

/**
 * Closed-form response of a damped spring released from rest at 0 towards 1
 * (`damping` < 1 overshoots and settles smoothly), `t` seconds after release.
 */
export function springTo(t: number, frequency: number, damping: number) {
  if (t <= 0) return 0;
  const decay = damping * frequency;
  const wd = frequency * Math.sqrt(1 - damping * damping);
  const envelope = Math.exp(-decay * t);
  if (envelope < 1e-4) return 1;
  return 1 - envelope * (Math.cos(wd * t) + (decay / wd) * Math.sin(wd * t));
}

/** First time `springTo` reaches 1, i.e. when it passes its target. */
export function springArrival(frequency: number, damping: number) {
  const decay = damping * frequency;
  const wd = frequency * Math.sqrt(1 - damping * damping);
  return (Math.PI - Math.atan(wd / decay)) / wd;
}

// Lid timings, shared by the lid itself and the body knocks it causes.
// Opening: the hinge spring swings it down, a little past fully open, and it
// settles back softly. Closing: pushed shut, it keeps speeding up until it
// slams into the body and rebounds slightly.
export const LID_OPEN = { frequency: 24, damping: 0.42 };
export const LID_OPEN_ARRIVAL = springArrival(LID_OPEN.frequency, LID_OPEN.damping);
export const LID_CLOSE = {
  duration: 0.13,
  kick: 0.2,
  bounce: 0.1,
  bounceTime: 0.07,
  restitution: 0.45,
};

/** Share of the way shut, `t` 0-1: initial push, then strong acceleration. */
export const lidCloseProgress = (t: number) =>
  LID_CLOSE.kick * t + (1 - LID_CLOSE.kick) * t * t * t;
