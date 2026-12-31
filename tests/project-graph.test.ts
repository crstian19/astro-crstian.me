import { describe, expect, test } from "bun:test";
import { readdirSync } from "node:fs";
import { parseActivity } from "../src/lib/github";
import { buildGraph, createPhysics, projectRadii } from "../src/lib/project-graph";
import { THEMES } from "../src/lib/project-themes";

const project = (id: string, commits = 10, releases = 0) => ({ id, commits, releases });
const theme = (name: string, projects: string[]) => ({ name, why: "", projects });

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
		[theme("Shared", ["a", "b", "b", "a-draft"]), theme("Alone", ["c", "a-draft"])],
	);

	test("only themes with two or more visible projects become nodes", () => {
		expect(graph.nodes.filter((n) => n.kind === "theme").map((n) => n.id)).toEqual(["theme:Shared"]);
	});

	test("links each visible project once", () => {
		expect(graph.links).toEqual([
			{ source: "a", target: "theme:Shared" },
			{ source: "b", target: "theme:Shared" },
		]);
	});

	test("a project without themes is still in the graph", () => {
		expect(graph.nodes.some((n) => n.id === "c")).toBe(true);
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
	const graph = buildGraph(
		readdirSync(new URL("../src/content/projects", import.meta.url)).map((id, i) => project(id, (i * 61) % 400, i % 9)),
		THEMES,
	);

	for (const [name, width, height] of [["wide", 1840, 860], ["desktop", 1080, 640], ["tablet", 700, 600], ["phone", 327, 620]] as const) {
		test(`settles inside the stage without overlapping projects (${name})`, () => {
			const { bodies, simulation } = createPhysics(graph, width, height);
			simulation.tick(500);
			for (const b of bodies) {
				expect(b.x).toBeGreaterThanOrEqual(b.radius - 1);
				expect(b.x).toBeLessThanOrEqual(width - b.radius + 1);
				expect(b.y).toBeGreaterThanOrEqual(b.radius - 1);
				expect(b.y).toBeLessThanOrEqual(height - b.radius + 1);
			}
			const projects = bodies.filter((b) => b.kind === "project");
			projects.forEach((a, i) =>
				projects.slice(i + 1).forEach((b) => expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(a.radius + b.radius - 1)),
			);
		});
	}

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
