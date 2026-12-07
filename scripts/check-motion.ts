// Fails the build when code reads the OS reduced-motion setting directly: that
// skips the header's motion button. Styles go through html[data-motion="reduce"]
// (or Tailwind's motion-safe: / motion-reduce:), scripts through src/lib/motion.ts.
import { Glob } from "bun";

const ALLOWED = new Set(["src/scripts/motion.js"]);
const offenders: string[] = [];

for await (const path of new Glob("src/**/*.{astro,ts,tsx,js,svelte,css}").scan(".")) {
	if (ALLOWED.has(path)) continue;
	const lines = (await Bun.file(path).text()).split("\n");
	lines.forEach((line, i) => {
		if (line.includes("prefers-reduced-motion")) offenders.push(`${path}:${i + 1}`);
	});
}

if (offenders.length) {
	console.error(
		`prefers-reduced-motion read directly in:\n  ${offenders.join("\n  ")}\n` +
			`Use html[data-motion="reduce"] or motion-safe:/motion-reduce: in styles and reducedMotion() / onMotionChange() from @lib/motion in scripts, so the header's motion button applies.`,
	);
	process.exit(1);
}
