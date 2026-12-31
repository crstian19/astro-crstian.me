import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { parseActivity } from "../src/lib/github";
import { type Graph, buildGraph, createPhysics as createPhysicsWith, languageGroups, projectRadii } from "../src/lib/project-graph";
import { THEMES } from "../src/lib/project-themes";

const project = (id: string, commits = 10, releases = 0) => ({ id, commits, releases });
const group = (name: string, projects: string[]) => ({ name, projects });

describe("projectRadii", () => {
	test("more commits or more releases make a bigger node", () => {
		const [small, commits, releases] = projectRadii([
			{ commits: 10, releases: 0 },
			{ commits: 200, releases: 0 },
			{ commits: 10, releases: 20 },
		]);
		expect(commits).toBeGreaterThan(small);
		expect(releases).toBeGreaterThan(small);
	});

	test("projects without any activity still get a visible node", () => {
		for (const r of projectRadii([{ commits: 0, releases: 0 }])) expect(r).toBeGreaterThan(0);
	});
});

describe("buildGraph", () => {
	const graph = buildGraph(
		[project("a"), project("b"), project("c")],
		[group("Shared", ["a", "b", "b", "a-draft"]), group("Alone", ["c", "a-draft"])],
		"topic",
	);

	test("by default only groups with two or more visible projects become hubs", () => {
		expect(graph.nodes.filter((n) => n.kind === "hub").map((n) => n.id)).toEqual(["topic:Shared"]);
	});

	test("links each visible project once", () => {
		expect(graph.links).toEqual([
			{ source: "a", target: "topic:Shared" },
			{ source: "b", target: "topic:Shared" },
		]);
	});

	test("a project without groups is still in the graph", () => {
		expect(graph.nodes.some((n) => n.id === "c")).toBe(true);
	});
});

describe("languageGroups", () => {
	const groups = languageGroups([
		{ id: "a", languages: ["Go", "Svelte", "Go"] },
		{ id: "b", languages: ["Go"] },
	]);

	test("puts each project once under every language it uses", () => {
		expect(groups).toEqual([group("Go", ["a", "b"]), group("Svelte", ["a"])]);
	});

	test("a language with a single project can still be a hub", () => {
		const { nodes } = buildGraph([project("a"), project("b")], groups, "language", 1);
		expect(nodes.filter((n) => n.kind === "hub").map((n) => n.id)).toEqual(["language:Go", "language:Svelte"]);
	});
});

describe("THEMES", () => {
	const slugs = readdirSync(new URL("../src/content/projects", import.meta.url));

	test("every project shares at least one theme (add new ones to src/lib/project-themes.ts)", () => {
		const connected = new Set(THEMES.flatMap((t) => t.projects));
		expect(slugs.filter((slug) => !connected.has(slug))).toEqual([]);
	});

	test("themes only name projects that exist, and join at least two", () => {
		for (const { name, projects } of THEMES) {
			expect({ name, unknown: projects.filter((id) => !slugs.includes(id)) }).toEqual({ name, unknown: [] });
			expect(new Set(projects).size).toBeGreaterThan(1);
		}
	});

	test("theme names are unique: they identify the node", () => {
		expect(new Set(THEMES.map((t) => t.name)).size).toBe(THEMES.length);
	});
});

describe("parseActivity", () => {
	test("reads commits and releases from the repo page", () => {
		expect(parseActivity('{"commitCount":"1,865","x":{"releases":{"releaseCount":9,"tagCount":9}}}')).toEqual({ commits: 1865, releases: 9 });
	});

	test("gives nothing when the page changed, so the frontmatter counts stay", () => {
		expect(parseActivity('<html>{"commitCount":"12"}</html>')).toBeUndefined();
		expect(parseActivity("")).toBeUndefined();
	});
});

describe("createPhysics", () => {
	// The real projects, with the languages in their frontmatter.
	const dir = new URL("../src/content/projects/", import.meta.url);
	const projects = readdirSync(dir).map((id, i) => ({
		...project(id, (i * 61) % 400, i % 9),
		languages: readFileSync(new URL(`${id}/index.md`, dir), "utf8").match(/^languages: \[(.+)\]$/m)![1].split(", "),
	}));
	const graph = buildGraph(projects, THEMES, "topic");
	const byLanguage = buildGraph(projects, languageGroups(projects), "language", 1);

	/** About the size the names have on the page: up to 5.5rem wide on phones and 8rem on the rest, then a new line. */
	const labelOf = (width: number) => (id: string) => {
		const [char, max, line] = width < 600 ? [6, 88, 14] : [6.6, 128, 16];
		const full = id.replace(/^\w+:/, "").length * char;
		return { width: Math.min(full, max), height: Math.ceil(full / max) * line };
	};
	const createPhysics = (g: Graph, width: number, height: number) => createPhysicsWith(g, width, height, labelOf(width));

	function expectSettled({ bodies }: ReturnType<typeof createPhysics>, width: number, height: number) {
		for (const b of bodies) {
			expect(b.x).toBeGreaterThanOrEqual(b.radius - 1);
			expect(b.x).toBeLessThanOrEqual(width - b.radius + 1);
			expect(b.y).toBeGreaterThanOrEqual(b.radius - 1);
			expect(b.y).toBeLessThanOrEqual(height - b.radius + 1);
		}
		const balls = bodies.filter((b) => b.kind === "project");
		balls.forEach((a, i) => balls.slice(i + 1).forEach((b) => expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(a.radius + b.radius - 1)));
	}

	for (const [name, width, height] of [["wide", 1840, 860], ["desktop", 1080, 640], ["tablet", 700, 600], ["phone", 327, 620]] as const) {
		test(`settles inside the stage without overlapping projects, by topic and after switching to language (${name})`, () => {
			const physics = createPhysics(graph, width, height);
			physics.simulation.tick(500);
			expectSettled(physics, width, height);
			physics.show(byLanguage);
			physics.simulation.tick(500);
			expectSettled(physics, width, height);
		});
	}

	for (const [name, width, height] of [["wide", 1840, 860], ["laptop", 1360, 700], ["desktop", 1080, 640], ["phone", 358, 600]] as const) {
		test(`the line to a language with one project doesn't run through another ball (${name})`, () => {
			// Switching at different moments gives different layouts.
			for (let ticks = 0; ticks <= 400; ticks += 20) {
				const { bodies, links, simulation, show } = createPhysics(graph, width, height);
				simulation.tick(ticks);
				show(byLanguage);
				simulation.tick(500);
				for (const { source, target } of links.filter((l) => links.filter((m) => m.target === l.target).length === 1)) {
					for (const other of bodies.filter((b) => b.kind === "project" && b !== source)) {
						const [dx, dy] = [target.x - source.x, target.y - source.y];
						const t = Math.min(1, Math.max(0, ((other.x - source.x) * dx + (other.y - source.y) * dy) / (dx * dx + dy * dy)));
						const distance = Math.hypot(source.x + t * dx - other.x, source.y + t * dy - other.y);
						expect({ ticks, line: target.id, through: distance < other.radius ? other.id : null }).toEqual({ ticks, line: target.id, through: null });
					}
				}
			}
		});
	}

	for (const [name, width, height] of [["wide", 1840, 860], ["desktop", 1080, 640], ["tablet", 700, 600], ["phone", 358, 670], ["small phone", 288, 670]] as const) {
		test(`names don't cover each other or another ball (${name})`, () => {
			const { bodies, simulation, show } = createPhysics(graph, width, height);
			const expectReadable = () => {
				simulation.tick(600);
				const covered: string[] = [];
				for (const a of bodies) {
					const size = labelOf(width)(a.id);
					const [left, top] = [a.x - size.width / 2, a.y + a.radius + 4];
					for (const b of bodies) {
						if (a === b) continue;
						const other = labelOf(width)(b.id);
						const dx = Math.min(left + size.width, b.x + other.width / 2) - Math.max(left, b.x - other.width / 2);
						const dy = Math.min(top + size.height, b.y + b.radius + 4 + other.height) - Math.max(top, b.y + b.radius + 4);
						if (dx > 2 && dy > 2) covered.push(`${a.id} / ${b.id}`);
						const nearX = Math.max(left, Math.min(b.x, left + size.width));
						const nearY = Math.max(top, Math.min(b.y, top + size.height));
						if (Math.hypot(nearX - b.x, nearY - b.y) < b.radius - 2) covered.push(`${a.id} under ${b.id}`);
					}
				}
				expect(covered).toEqual([]);
			};
			expectReadable();
			show(byLanguage);
			expectReadable();
		});
	}

	test("switching keeps the projects where they are and changes only the hubs and links", () => {
		const { bodies, links, simulation, show } = createPhysics(graph, 1080, 640);
		simulation.tick(300);
		const places = () => bodies.filter((b) => b.kind === "project").map((b) => [b.id, b.x, b.y]);
		const before = places();
		show(byLanguage);
		expect(places()).toEqual(before);
		expect(bodies.filter((b) => b.kind === "hub").every((b) => b.id.startsWith("language:"))).toBe(true);
		expect(links.length).toBe(byLanguage.links.length);
		expect(links.every((l) => bodies.includes(l.source) && bodies.includes(l.target))).toBe(true);
	});

	test("a node thrown at the edge bounces back", () => {
		const { bodies, simulation } = createPhysics(graph, 1080, 640);
		simulation.tick(300);
		bodies[0].vx = 400;
		let maxX = 0;
		for (let i = 0; i < 200; i++) {
			simulation.tick();
			maxX = Math.max(maxX, bodies[0].x);
			expect(bodies[0].x).toBeLessThanOrEqual(1080 - bodies[0].radius + 1);
		}
		expect(bodies[0].x).toBeLessThan(maxX);
	});
});
