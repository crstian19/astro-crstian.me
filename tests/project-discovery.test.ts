import { test, expect } from "bun:test";
import { projectIndex } from "../src/lib/project-search";
import { projectIdsForTopic } from "../src/lib/project-themes";
import { projectCard } from "../src/lib/project-card";
import { nextSkyFrame } from "../src/lib/sky-frame";
import { buildGraph, graphForHub } from "../src/lib/project-graph";
import { groupRoles } from "../src/lib/work";

test("search trims input and includes ids and tags", () => {
	const entry = { id: "storagebox", data: { title: "Metrics", tags: ["Prometheus"] } };
	const search = projectIndex([entry]);
	expect(search(" storagebox ")).toEqual([entry]);
	expect(search("Prometheus")).toEqual([entry]);
	expect(search(" x ")).toEqual([]);
	expect(search("zzzzzz")).toEqual([]);
});

test("topics preserve order and only include published ids passed in", () => {
	const ids = ["sealbox", "gluetun-exporter", "teslamate-achievements"];
	expect([...projectIdsForTopic("Grafana", ids)]).toEqual(ids.slice(1));
	expect([...projectIdsForTopic("", ids)]).toEqual(ids);
});

test("social image escapes project content", () => {
	const svg = projectCard({ title: "A & B", summary: "<text>", tags: ["R&D"] });
	expect(svg).toContain("A &amp; B");
	expect(svg).toContain("&lt;text&gt;");
	expect(svg).toContain("R&amp;D");
});

test("sky limits drawing on fast displays and skips missed frames", () => {
	for (const width of [390, 1440]) {
		let deadline = 0;
		let draws = 0;
		for (let frame = 0; frame < 120; frame++) {
			const next = nextSkyFrame(frame * 1000 / 120, deadline, width);
			if (next === null) continue;
			draws++;
			deadline = next;
		}
		expect(draws).toBe(width === 390 ? 30 : 60);
		expect(nextSkyFrame(8000, deadline, width)).toBeGreaterThan(8000);
	}
});

test("sky draws every frame of a 60 Hz screen, with timestamps rounded to 1 ms", () => {
	for (const hz of [59.94, 60]) {
		let deadline = 0;
		let skipped = 0;
		for (let frame = 0; frame < hz * 60; frame++) {
			const next = nextSkyFrame(Math.round(frame * 1000 / hz), deadline, 1440);
			if (next === null) skipped++;
			else deadline = next;
		}
		expect(skipped).toBe(0);
	}
});

test("isolating a hub removes unrelated nodes and edges without changing the full graph", () => {
	const projects = ["a", "b", "c"].map(id => ({ id, commits: 1, releases: 0 }));
	const graph = buildGraph(projects, [{ name: "One", projects: ["a", "b"] }, { name: "Two", projects: ["a", "c"] }], "topic");
	const selected = graphForHub(graph, "topic:One");
	expect(selected.nodes.map(n => n.id)).toEqual(["a", "b", "topic:One"]);
	expect(selected.links).toHaveLength(2);
	expect(graph.links).toHaveLength(4);
});

test("only consecutive roles with the same employer share a heading", () => {
	const roles = ["A", "A", "B", "A"].map(company => ({ data: { company } }));
	expect(groupRoles(roles)).toEqual([roles.slice(0, 2), [roles[2]], [roles[3]]]);
});

test("every project has a short description of at most 60 characters", async () => {
	for (const path of new Bun.Glob("src/content/projects/**/index.md").scanSync()) {
		const frontmatter = (await Bun.file(path).text()).split(/^---$/m)[1];
		const { short } = Bun.YAML.parse(frontmatter);
		expect(short, path).toBeString();
		expect(short.trim(), path).not.toBeEmpty();
		expect(short.length, path).toBeLessThanOrEqual(60);
	}
});
