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
/** Alpha from which a pixel counts as part of the drawing. */
const VISIBLE = 40;

/** Centre and radius of the smallest circle around the points (Bădoiu-Clarkson: step towards the farthest one, less each time). */
function enclosingCircle(points: [number, number][]) {
	let [x, y] = points[0];
	const farthest = () => points.reduce((best, p) => (Math.hypot(p[0] - x, p[1] - y) > Math.hypot(best[0] - x, best[1] - y) ? p : best));
	for (let i = 1; i <= 400; i++) {
		const [fx, fy] = farthest();
		x += (fx - x) / (i + 1);
		y += (fy - y) / (i + 1);
	}
	const [fx, fy] = farthest();
	return { x, y, radius: Math.hypot(fx - x, fy - y) };
}

/** Fits a square logo from its alpha channel (`side` × `side` bytes). */
export function fitLogo(alpha: Uint8Array, side: number): LogoFit {
	const outline: [number, number][] = [];
	let area = 0;
	for (let y = 0; y < side; y++) {
		const row: number[] = [];
		for (let x = 0; x < side; x++) if (alpha[y * side + x] >= VISIBLE) row.push(x);
		area += row.length;
		// The ends of each row are enough to find the circle.
		if (row.length) outline.push([row[0], y], [row[row.length - 1] + 1, y], [row[0], y + 1], [row[row.length - 1] + 1, y + 1]);
	}
	if (!outline.length) return { size: 1, x: 0, y: 0, round: false };
	// A tile becomes a disc: as a square, its corners would force the drawing inside to be small.
	if (area > TILE * side * side) return { size: 2 * REACH, x: 0, y: 0, round: true };

	const circle = enclosingCircle(outline);
	const sizeByArea = Math.sqrt((COVER * Math.PI * side * side) / area);
	const sizeByReach = (REACH * side) / circle.radius;
	const size = Math.min(sizeByArea, sizeByReach);
	const shift = (centre: number) => (0.5 - centre / side) * size;
	return { size, x: shift(circle.x), y: shift(circle.y), round: false };
}
