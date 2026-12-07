// Client side only. src/scripts/motion.js sets <html data-motion> from the OS
// setting or the header's motion button; read it here, not with matchMedia.

/** Whether animations should stay still. */
export const reducedMotion = () => document.documentElement.dataset.motion === "reduce";

/**
 * Runs `callback` whenever the visitor or the OS switches motion on or off.
 * With an `owner`, the listener goes away once that element has left the page
 * (the client router keeps `document` across navigations).
 */
export function onMotionChange(callback: (reduced: boolean) => void, owner?: Element) {
	const listener = () => {
		if (owner && !owner.isConnected) return document.removeEventListener("motion:change", listener);
		callback(reducedMotion());
	};
	document.addEventListener("motion:change", listener);
}
