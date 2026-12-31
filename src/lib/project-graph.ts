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
import type { Theme } from "./project-themes";

/** A release is rarer than a commit, so it weighs as much as this many. */
const RELEASE_WEIGHT = 5;
const MIN_RADIUS = 24;
const MAX_RADIUS = 66;
const THEME_RADIUS = 5;

type GraphProject = { id: string; commits: number; releases: number };

export type GraphNode = { id: string; kind: "project" | "theme"; radius: number };
export type GraphLink = { source: string; target: string };

/** Radius of each project, in px on a full-size stage: the area follows the activity. */
export function projectRadii(projects: Pick<GraphProject, "commits" | "releases">[]) {
	const scores = projects.map((p) => p.commits + p.releases * RELEASE_WEIGHT);
	const max = Math.max(1, ...scores);
	return scores.map((score) => Math.round(MIN_RADIUS + (MAX_RADIUS - MIN_RADIUS) * Math.sqrt(score / max)));
}

/**
 * Projects joined through the themes they share (src/lib/project-themes.ts).
 * Each theme is a small node of its own. Themes with fewer than two of the
 * given projects (the rest can be drafts) are left out.
 */
export function buildGraph(projects: GraphProject[], themes: Theme[]): { nodes: GraphNode[]; links: GraphLink[] } {
	const radii = projectRadii(projects);
	const known = new Set(projects.map((p) => p.id));
	const shared = themes
		.map(({ name, projects }) => ({ id: `theme:${name}`, members: [...new Set(projects)].filter((id) => known.has(id)) }))
		.filter(({ members }) => members.length > 1);
	return {
		nodes: [
			...projects.map(({ id }, i): GraphNode => ({ id, kind: "project", radius: radii[i] })),
			...shared.map(({ id, members }): GraphNode => ({ id, kind: "theme", radius: THEME_RADIUS + members.length })),
		],
		links: shared.flatMap(({ id, members }) => members.map((member) => ({ source: member, target: id }))),
	};
}

export type Body = GraphNode & SimulationNodeDatum & { x: number; y: number; vx: number; vy: number };

/** Room under each node for its label (two lines), and half its width. */
const LABEL = 36;
const LABEL_HALF = 42;
/** Share of the speed kept when a node hits the edge of the stage. */
const BOUNCE = 0.6;

/** How much smaller or bigger nodes are drawn on a stage of this size. */
export const stageScale = (width: number, height: number) => Math.min(1.3, Math.max(0.55, Math.sqrt((width * height) / (1080 * 640))));

/**
 * The simulation, stopped: call `tick()` once per 1/60 s. Everything starts in
 * the middle, so the first ticks spread it out. `resize()` fits it to a stage.
 */
export function createPhysics(graph: { nodes: GraphNode[]; links: GraphLink[] }, width: number, height: number) {
	const base = new Map(graph.nodes.map((n) => [n.id, n.radius]));
	const bodies: Body[] = graph.nodes.map((node, i) => {
		// Golden-angle spiral: a different spot for each node, and the same on every visit.
		const angle = i * 2.39996;
		const r = 6 * Math.sqrt(i);
		return { ...node, x: width / 2 + r * Math.cos(angle), y: height / 2 + r * Math.sin(angle), vx: 0, vy: 0 };
	});
	const links = graph.links.map((link): SimulationLinkDatum<Body> => ({ ...link }));
	const stage = { width, height };
	let time = 0;

	const link = forceLink<Body, SimulationLinkDatum<Body>>(links).id((n) => n.id);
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

	// Last force to run: nodes bounce off the edges instead of leaving.
	const bounce = (position: number, speed: number, min: number, max: number) => {
		if (position + speed < min) return [Math.max(position, min), Math.abs(speed) * BOUNCE];
		if (position + speed > max) return [Math.min(position, max), -Math.abs(speed) * BOUNCE];
		return [position, speed];
	};
	const sideRoom = (b: Body) => Math.max(b.radius, LABEL_HALF);
	const walls = () => {
		for (const b of bodies) {
			[b.x, b.vx] = bounce(b.x, b.vx, sideRoom(b), stage.width - sideRoom(b));
			[b.y, b.vy] = bounce(b.y, b.vy, b.radius, stage.height - b.radius - LABEL);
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
		.force("walls", walls);

	function resize(nextWidth: number, nextHeight: number) {
		const scale = stageScale(nextWidth, nextHeight);
		for (const b of bodies) {
			b.x *= nextWidth / stage.width;
			b.y *= nextHeight / stage.height;
			b.radius = base.get(b.id)! * scale;
		}
		stage.width = nextWidth;
		stage.height = nextHeight;
		// Re-set the accessors: d3 caches their values per node.
		link.distance((l) => (l.source as Body).radius + 64 * scale).strength(0.16);
		charge.strength((b) => (b.kind === "project" ? -(320 + b.radius * 9) : -260) * scale);
		collide.radius((b) => b.radius + (b.kind === "project" ? 18 : 14) * scale);
		// Pull harder along the short side, so the graph takes the stage's shape.
		const ratio = nextWidth / nextHeight;
		x.x(nextWidth / 2).strength(0.045 / ratio);
		y.y((nextHeight - LABEL) / 2).strength(0.045 * ratio);
	}
	resize(width, height);

	return { bodies, links: links as unknown as { source: Body; target: Body }[], simulation, resize };
}
