// The graph on /projects/graph: what it shows (built at build time) and how it moves
// (the same d3-force simulation style as Obsidian's graph view, in the browser).
import {
	forceCollide,
	forceLink,
	forceManyBody,
	forceSimulation,
	forceX,
	forceY,
	type SimulationLinkDatum,
	type SimulationNodeDatum,
} from "d3-force";

/** A release is rarer than a commit, so it weighs as much as this many. */
const RELEASE_WEIGHT = 5;
const MIN_RADIUS = 24;
const MAX_RADIUS = 66;
const HUB_RADIUS = 5;

type GraphProject = { id: string; commits: number; releases: number };

export type GraphNode = { id: string; kind: "project" | "hub"; radius: number };
export type GraphLink = { source: string; target: string };
export type Graph = { nodes: GraphNode[]; links: GraphLink[] };

/** Radius of each project, in px on a full-size stage: the area follows the activity. */
export function projectRadii(projects: Pick<GraphProject, "commits" | "releases">[]) {
	const scores = projects.map((p) => p.commits + p.releases * RELEASE_WEIGHT);
	const max = Math.max(1, ...scores);
	return scores.map((score) => Math.round(MIN_RADIUS + (MAX_RADIUS - MIN_RADIUS) * Math.sqrt(score / max)));
}

/** Something projects have in common: a theme or a language. */
export type Group = { name: string; projects: string[] };

/** One group per language, with the projects written in it. */
export function languageGroups(projects: { id: string; languages: string[] }[]): Group[] {
	const groups = new Map<string, Set<string>>();
	for (const { id, languages } of projects) {
		for (const name of languages) groups.set(name, (groups.get(name) ?? new Set()).add(id));
	}
	return [...groups].map(([name, ids]) => ({ name, projects: [...ids] }));
}

/**
 * Projects joined through the groups they share. Each group is a small node of
 * its own (a hub), with id `<prefix>:<name>`: joining the projects directly
 * would link every Go project with all the others. Groups with fewer than `min`
 * of the given projects (the rest can be drafts) are left out.
 */
export function buildGraph(projects: GraphProject[], groups: Group[], prefix: string, min = 2): Graph {
	const radii = projectRadii(projects);
	const known = new Set(projects.map((p) => p.id));
	const hubs = groups
		.map(({ name, projects }) => ({ id: `${prefix}:${name}`, members: [...new Set(projects)].filter((id) => known.has(id)) }))
		.filter(({ members }) => members.length >= min);
	return {
		nodes: [
			...projects.map(({ id }, i): GraphNode => ({ id, kind: "project", radius: radii[i] })),
			...hubs.map(({ id, members }): GraphNode => ({ id, kind: "hub", radius: HUB_RADIUS + Math.min(6, members.length) })),
		],
		links: hubs.flatMap(({ id, members }) => members.map((member) => ({ source: member, target: id }))),
	};
}

export type Body = GraphNode & SimulationNodeDatum & { x: number; y: number; vx: number; vy: number };

/** Size of a node's name, drawn centred under its ball, in px. */
export type Label = { width: number; height: number };
const LABEL_GAP = 4;
/** Free space kept around each name. */
const LABEL_MARGIN = 5;
/** How hard overlapping names push each other apart. */
const PUSH = 0.35;
/** Share of the speed kept when a node hits the edge of the stage. */
const BOUNCE = 0.6;

/** How much smaller or bigger nodes are drawn on a stage of this size. */
export const stageScale = (width: number, height: number) => Math.min(1.3, Math.max(0.55, Math.sqrt((width * height) / (1080 * 640))));

/**
 * The simulation, stopped: call `tick()` once per 1/60 s. Everything starts in
 * the middle, so the first ticks spread it out. `resize()` fits it to a stage
 * and `show()` changes the connections; `bodies` and `links` are always the
 * current ones. `labelOf` gives the size of a node's name on the current stage.
 */
export function createPhysics(graph: Graph, width: number, height: number, labelOf: (id: string) => Label) {
	const base = new Map<string, number>();
	const labels = new Map<string, Label>();
	const bodies: Body[] = [];
	const links: { source: Body; target: Body }[] = [];
	const stage = { width, height };
	let time = 0;

	const link = forceLink<Body, SimulationLinkDatum<Body>>();
	const charge = forceManyBody<Body>();
	const x = forceX<Body>();
	const y = forceY<Body>();
	const collide = forceCollide<Body>().iterations(3).strength(0.8);

	// A slow float, so the graph never looks frozen.
	const drift = () => {
		time++;
		bodies.forEach((b, i) => {
			b.vx += Math.sin(time / 97 + i * 1.7) * 0.012;
			b.vy += Math.cos(time / 113 + i * 2.3) * 0.012;
		});
	};

	// Names take up room too: no name ends up on top of another one or of a ball.
	type Box = [left: number, top: number, right: number, bottom: number];
	const boxes = (b: Body): Box[] => {
		const [bx, by] = [b.x + b.vx, b.y + b.vy];
		const { width, height } = labels.get(b.id)!;
		const top = by + b.radius + LABEL_GAP;
		const side = b.radius * 0.9; // a ball doesn't fill the corners of its box
		return [
			[bx - side, by - side, bx + side, by + side],
			[bx - width / 2 - LABEL_MARGIN, top - LABEL_MARGIN, bx + width / 2 + LABEL_MARGIN, top + height + LABEL_MARGIN],
		];
	};
	const separateLabels = () => {
		bodies.forEach((a, i) => {
			for (const b of bodies.slice(i + 1)) {
				for (const [p, q] of [[1, 1], [0, 1], [1, 0]]) {
					const [m, n] = [boxes(a)[p], boxes(b)[q]];
					const overlapX = Math.min(m[2], n[2]) - Math.max(m[0], n[0]);
					const overlapY = Math.min(m[3], n[3]) - Math.max(m[1], n[1]);
					if (overlapX <= 0 || overlapY <= 0) continue;
					// Apart mostly along the shorter way out. Choosing only one of the two made them tremble when both were alike.
					const total = overlapX + overlapY;
					const push = (PUSH * 2 * overlapX * overlapY) / (total * total);
					const pushX = push * overlapY * (m[0] + m[2] < n[0] + n[2] ? 1 : -1);
					const pushY = push * overlapX * (m[1] + m[3] < n[1] + n[3] ? 1 : -1);
					a.vx -= pushX;
					b.vx += pushX;
					a.vy -= pushY;
					b.vy += pushY;
				}
			}
		});
	};

	// Last force to run: nodes bounce off the edges instead of leaving.
	const bounce = (position: number, speed: number, min: number, max: number) => {
		if (position + speed < min) return [Math.max(position, min), Math.abs(speed) * BOUNCE];
		if (position + speed > max) return [Math.min(position, max), -Math.abs(speed) * BOUNCE];
		return [position, speed];
	};
	const sideRoom = (b: Body) => Math.max(b.radius, labels.get(b.id)!.width / 2);
	const walls = () => {
		for (const b of bodies) {
			[b.x, b.vx] = bounce(b.x, b.vx, sideRoom(b), stage.width - sideRoom(b));
			[b.y, b.vy] = bounce(b.y, b.vy, b.radius, stage.height - b.radius - LABEL_GAP - labels.get(b.id)!.height);
		}
	};

	const simulation = forceSimulation<Body>(bodies)
		.stop()
		.velocityDecay(0.18)
		.alphaDecay(0.015)
		.force("link", link)
		.force("charge", charge)
		.force("x", x)
		.force("y", y)
		.force("collide", collide)
		.force("drift", drift)
		.force("labels", separateLabels)
		.force("walls", walls);

	function resize(nextWidth: number, nextHeight: number) {
		const scale = stageScale(nextWidth, nextHeight);
		for (const b of bodies) {
			b.x *= nextWidth / stage.width;
			b.y *= nextHeight / stage.height;
			b.radius = base.get(b.id)! * scale;
			labels.set(b.id, labelOf(b.id));
		}
		stage.width = nextWidth;
		stage.height = nextHeight;
		// Re-set the accessors: d3 caches their values per node.
		// A hub with a single project stays right next to it, so no other ball fits in between and seems to be connected.
		const degree = new Map<unknown, number>();
		for (const { target } of links) degree.set(target, (degree.get(target) ?? 0) + 1);
		const alone = (l: SimulationLinkDatum<Body>) => degree.get(l.target) === 1;
		link.distance((l) => (l.source as Body).radius + (alone(l) ? 34 : 64) * scale).strength((l) => (alone(l) ? 0.9 : 0.16));
		charge.strength((b) => (b.kind === "project" ? -(320 + b.radius * 9) : -260) * scale);
		collide.radius((b) => b.radius + (b.kind === "project" ? 18 : 14) * scale);
		// Pull harder along the short side, so the graph takes the stage's shape.
		const ratio = nextWidth / nextHeight;
		x.x(nextWidth / 2).strength(0.045 / ratio);
		y.y((nextHeight - 36) / 2).strength(0.045 * ratio);
	}

	/** Switches to another graph: the nodes in both stay where they are, and new hubs come out from among their projects. */
	function show(next: Graph) {
		const current = new Map(bodies.map((b) => [b.id, b]));
		base.clear();
		for (const node of next.nodes) base.set(node.id, node.radius);

		// A bit towards the middle, where there is more room than at the edges.
		const inward = (position: number, size: number) => position + (size / 2 - position) * 0.3;
		const nextBodies = next.nodes.map((node, i): Body => {
			const existing = current.get(node.id);
			if (existing) return existing;
			const near = next.links.flatMap((l) => (l.target === node.id ? (current.get(l.source) ?? []) : []));
			const mean = (of: (b: Body) => number, fallback: number) => (near.length ? near.reduce((sum, b) => sum + of(b), 0) / near.length : fallback);
			// Golden-angle spiral: a different spot for each node, and the same on every visit.
			const angle = i * 2.39996;
			const r = 6 * Math.sqrt(i);
			return {
				...node,
				x: inward(mean((b) => b.x, stage.width / 2), stage.width) + r * Math.cos(angle),
				y: inward(mean((b) => b.y, stage.height / 2), stage.height) + r * Math.sin(angle),
				vx: 0,
				vy: 0,
			};
		});
		bodies.splice(0, bodies.length, ...nextBodies);
		const byId = new Map(bodies.map((b) => [b.id, b]));
		links.splice(0, links.length, ...next.links.map((l) => ({ source: byId.get(l.source)!, target: byId.get(l.target)! })));

		link.links([]); // the old links point at nodes that may be gone
		simulation.nodes(bodies);
		link.links(links);
		resize(stage.width, stage.height);
		simulation.alpha(1);
	}
	show(graph);

	return { bodies, links, simulation, resize, show };
}

/** Keep the original radii when focusing the simulation on one hub. */
export function graphForHub(graph: Graph, hub: string): Graph {
	const links = graph.links.filter(link => link.target === hub);
	const ids = new Set([hub, ...links.map(link => link.source)]);
	return { nodes: graph.nodes.filter(node => ids.has(node.id)), links };
}
