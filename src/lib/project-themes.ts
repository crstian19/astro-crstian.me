// What the projects have in common, picked by hand for the graph on
// /projects/graph. The tags say what a project is built with; a theme says why
// two of them belong together. `why` has to be true of every project listed.

export type Theme = {
	name: string;
	/** One sentence, shown when the theme is hovered or tapped. */
	why: string;
	/** Slugs in src/content/projects. */
	projects: string[];
};

export const THEMES: Theme[] = [
	{
		name: "Coding with AI",
		why: "Everyday tools for coding with AI: writing the commits, taming the agents, watching the usage, handing over secrets.",
		projects: ["llamit", "pi-crstian", "herdr-focus-resume", "nanoleaf-claude-usage", "sealbox"],
	},
	{
		name: "Local models",
		why: "The model runs on your own machine, because the data can't go to someone else's API.",
		projects: ["llamit", "radcheck"],
	},
	{
		name: "Private by design",
		why: "Your data stays yours: processed locally, encrypted end to end or never stored.",
		projects: ["llamit", "radcheck", "sealbox", "tesla-dashcam-decrypt-go", "herakleo", "aire-wurcia"],
	},
	{
		name: "Applied cryptography",
		why: "One locks secrets so they open only once, the other unlocks the clips Tesla encrypts.",
		projects: ["sealbox", "tesla-dashcam-decrypt-go"],
	},
	{
		name: "Life with a Tesla",
		why: "Things the car should have come with: a launcher, a clip decrypter and achievements.",
		projects: ["tesdash", "tesla-dashcam-decrypt-go", "teslamate-achievements"],
	},
	{
		name: "Something to watch",
		why: "The shortest way from a link or a list to a video playing.",
		projects: ["aceplay", "herakleo", "tesdash"],
	},
	{
		name: "Grafana dashboards",
		why: "Install it and the Grafana dashboard is already made.",
		projects: ["prometheus-storagebox-exporter", "gluetun-exporter", "teslamate-achievements"],
	},
	{
		name: "Homelab",
		why: "A container image to run on your own server.",
		projects: ["prometheus-storagebox-exporter", "gluetun-exporter", "sealbox", "tesdash"],
	},
	{
		name: "Smart home",
		why: "Home Assistant and Nanoleaf: the house shows what is going on.",
		projects: ["ha-living-cards", "nanoleaf-claude-usage"],
	},
	{
		name: "Data at a glance",
		why: "Numbers turned into something you understand by looking: dots, panels, trophies, a drum filling up.",
		projects: ["aire-wurcia", "ha-living-cards", "nanoleaf-claude-usage", "teslamate-achievements"],
	},
	{
		name: "Pretty terminals",
		why: "Command line tools with a proper interface, made with Charm.",
		projects: ["aceplay", "tesla-dashcam-decrypt-go", "nanoleaf-claude-usage"],
	},
	{
		name: "Rebuilt my way",
		why: "Someone else's good idea, ported or written again.",
		projects: ["aceplay", "tesla-dashcam-decrypt-go", "pi-crstian"],
	},
];
