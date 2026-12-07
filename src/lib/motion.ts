// Client side only. src/scripts/motion.js sets <html data-motion> from the OS
// setting or the header's motion button; read it here, not with matchMedia.

/** Whether animations should stay still. */
export const reducedMotion = () => document.documentElement.dataset.motion === "reduce";

/** Runs `callback` whenever the visitor or the OS switches motion on or off. */
export function onMotionChange(callback: (reduced: boolean) => void) {
  document.addEventListener("motion:change", () => callback(reducedMotion()));
}
