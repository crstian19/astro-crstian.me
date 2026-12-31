// Makes the logos in the graph look the same size and sit in the middle of
// their ball, whatever empty space, shape or lean each file has.

/**
 * Where to draw a logo in its ball. All in ball radii: the image's side, and
 * how far to move it. `round` logos are cut to a circle.
 */
export type LogoFit = { size: number; x: number; y: number; round: boolean };

/** Share of the ball's surface a logo should cover. */
const COVER = 0.42;
/** How far from the centre a logo can reach. */
const REACH = 0.84;
/** A logo that covers more of its file than this is a tile with its own background, like an app icon. */
const TILE = 0.9;
/** How much the centre of mass counts when centring, against the middle of the box. */
const MASS = 0.2;
/** Alpha from which a pixel counts as part of the drawing. */
const VISIBLE = 40;

/** Fits a square logo from its alpha channel (`side` × `side` bytes). */
export function fitLogo(alpha: Uint8Array, side: number): LogoFit {
	const outline: [number, number][] = [];
	let area = 0;
	let sumX = 0;
	let sumY = 0;
	for (let y = 0; y < side; y++) {
		let first = -1;
		let last = -1;
		for (let x = 0; x < side; x++) {
			if (alpha[y * side + x] < VISIBLE) continue;
			if (first < 0) first = x;
			last = x;
			area++;
			sumX += x + 0.5;
			sumY += y + 0.5;
		}
		// The ends of each row are enough to know how far the drawing reaches.
		if (last >= 0) outline.push([first, y], [last + 1, y], [first, y + 1], [last + 1, y + 1]);
	}
	if (!area) return { size: 1, x: 0, y: 0, round: false };
	// A tile becomes a disc: as a square, its corners would force the drawing inside to be small.
	if (area > TILE * side * side) return { size: 2 * REACH, x: 0, y: 0, round: true };

	// Mostly the middle of the drawing's box, so opposite margins look even, pulled
	// a little towards its centre of mass, so a loose tip (an antenna, a raised
	// hand) doesn't push the rest aside.
	const middle = (values: number[]) => (Math.min(...values) + Math.max(...values)) / 2;
	const centre = (values: number[], mass: number) => middle(values) * (1 - MASS) + mass * MASS;
	const cx = centre(outline.map(([x]) => x), sumX / area);
	const cy = centre(outline.map(([, y]) => y), sumY / area);
	const radius = Math.max(...outline.map(([x, y]) => Math.hypot(x - cx, y - cy)));

	const sizeByArea = Math.sqrt((COVER * Math.PI * side * side) / area);
	const sizeByReach = (REACH * side) / radius;
	const size = Math.min(sizeByArea, sizeByReach);
	const shift = (from: number) => (0.5 - from / side) * size;
	return { size, x: shift(cx), y: shift(cy), round: false };
}
