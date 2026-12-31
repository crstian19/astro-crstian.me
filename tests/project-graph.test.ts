import { describe, expect, test } from "bun:test";
import { parseActivity } from "../src/lib/github";
import { buildGraph, createPhysics, projectRadii } from "../src/lib/project-graph";

const project = (id: string, tags: string[], commits = 10, releases = 0) => ({ id, tags, commits, releases });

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
	const graph = buildGraph([project("a", ["Go", "CLI"]), project("b", ["Go", "Go"]), project("c", ["Python"])]);

	test("only tags shared by two or more projects become nodes", () => {
		expect(graph.nodes.filter((n) => n.kind === "tag").map((n) => n.id)).toEqual(["tag:Go"]);
	});

	test("a repeated tag links its project once", () => {
		expect(graph.links).toEqual([
			{ source: "a", target: "tag:Go" },
			{ source: "b", target: "tag:Go" },
		]);
	});

	test("a project that shares nothing is still in the graph", () => {
		expect(graph.nodes.some((n) => n.id === "c")).toBe(true);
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
	const tags = ["Go", "CLI", "Docker", "Linux", "AI"];
	const graph = buildGraph(
		Array.from({ length: 15 }, (_, i) => project(`p${i}`, [tags[i % 5], tags[(i * 3 + 1) % 5]], (i * 61) % 400, i % 9)),
	);

	for (const [name, width, height] of [["desktop", 1080, 640], ["tablet", 700, 600], ["phone", 327, 620]] as const) {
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
