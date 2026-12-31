// What the projects have in common, picked by hand for the graph on
// /projects/graph. The tags say what a project is built with; a theme says why
// two of them belong together. `why` has to be true of every project listed.

export type Theme = {
	/** A plain noun, like a tag ("Tesla", "Privacy"): no slogans. */
	name: string;
	/** One dry, factual sentence, shown when the theme is hovered or tapped. */
	why: string;
	/** Slugs in src/content/projects. */
	projects: string[];
};

export const THEMES: Theme[] = [
	{
		name: "AI coding",
		why: "Tools for programming with AI.",
		projects: ["llamit", "pi-crstian", "herdr-focus-resume", "nanoleaf-claude-usage", "sealbox"],
	},
	{
		name: "Local LLMs",
		why: "They run a language model on your own machine.",
		projects: ["llamit", "radcheck"],
	},
	{
		name: "Privacy",
		why: "Your data stays on your machine, or is encrypted before it leaves it.",
		projects: ["llamit", "radcheck", "sealbox", "tesla-dashcam-decrypt-go", "herakleo", "aire-wurcia"],
	},
	{
		name: "Encryption",
		why: "sealbox encrypts secrets, Tesdecrypt decrypts Tesla dashcam clips.",
		projects: ["sealbox", "tesla-dashcam-decrypt-go"],
	},
	{
		name: "Tesla",
		why: "Made for Tesla owners.",
		projects: ["tesdash", "tesla-dashcam-decrypt-go", "teslamate-achievements"],
	},
	{
		name: "Streaming",
		why: "They open streams: Ace Stream links, IPTV channels, or streaming apps in the car.",
		projects: ["aceplay", "herakleo", "tesdash"],
	},
	{
		name: "Grafana",
		why: "They include a Grafana dashboard.",
		projects: ["prometheus-storagebox-exporter", "gluetun-exporter", "teslamate-achievements"],
	},
	{
		name: "Self-hosted",
		why: "They run on your own server from a container image.",
		projects: ["prometheus-storagebox-exporter", "gluetun-exporter", "sealbox", "tesdash"],
	},
	{
		name: "Smart home",
		why: "They work with Home Assistant and Nanoleaf panels.",
		projects: ["ha-living-cards", "nanoleaf-claude-usage"],
	},
	{
		name: "Data visualization",
		why: "They show data as something visual: dots, panels, trophies or animated cards.",
		projects: ["aire-wurcia", "ha-living-cards", "nanoleaf-claude-usage", "teslamate-achievements"],
	},
	{
		name: "Terminal UI",
		why: "Command line tools with an interface made with Charm.",
		projects: ["aceplay", "tesla-dashcam-decrypt-go", "nanoleaf-claude-usage"],
	},
	{
		name: "Ports",
		why: "Ports or rewrites of existing tools.",
		projects: ["aceplay", "tesla-dashcam-decrypt-go", "pi-crstian"],
	},
];

export function projectIdsForTopic(name: string, ids: string[]) {
	const topic = THEMES.find((theme) => theme.name === name);
	return new Set(topic ? ids.filter((id) => topic.projects.includes(id)) : ids);
}
