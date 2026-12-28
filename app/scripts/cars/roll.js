// How a turning wheel looks, for the pictures and for the 3D models. All speeds are radians a second.
/** What the eye sees. A real wheel at speed turns so far between two pictures that it seems to stand still or to run backwards, so the turning on the screen levels off. @param {number} w */
export const seen = (w) => 17 * Math.tanh(w / 17);
/** How blurred the spokes are: 0 is sharp, and a wheel at full speed keeps a hint of its spokes, so it is seen to turn. @param {number} w */
export const blur = (w) => Math.min(0.86, Math.max(0, (Math.abs(w) - 8) / 42));
/** Over how many radians a spoke is smeared at full speed. */
export const ARC = 0.5;
