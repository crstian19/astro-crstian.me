function escapeXml(text: string) {
	return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

export function projectCard({ title, summary, tags }: { title: string; summary: string; tags: string[] }) {
	const words = summary.split(" ");
	const lines = [""];
	for (const word of words) {
		const last = lines.length - 1;
		const line = (lines[last] + " " + word).trim();
		if (line.length > 49 && lines[last]) lines.push(word);
		else lines[last] = line;
	}
	const compact = lines.length > 3;
	const size = Math.min(92, Math.floor(1600 / title.length));
	return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
		<defs>
			<radialGradient id="sky" cx="92%" cy="0%" r="90%">
				<stop stop-color="#533393"/><stop offset="1" stop-color="#080810"/>
			</radialGradient>
			<linearGradient id="color"><stop stop-color="#a8d7ff"/><stop offset="1" stop-color="#edb7ff"/></linearGradient>
		</defs>
		<rect width="1200" height="630" fill="url(#sky)"/>
		<g font-family="sans-serif" fill="#eeeefa">
			<text x="78" y="106" font-size="32">Cristian Gutiérrez</text>
			<text x="1120" y="106" text-anchor="end" font-size="30">crstian.me</text>
			<text x="76" y="270" font-size="${size}" font-weight="bold" fill="url(#color)">${escapeXml(title)}</text>
			${lines.map((line, i) => `<text x="80" y="${350 + (compact ? 40 : 47) * i}" font-size="${compact ? 32 : 36}">${escapeXml(line)}</text>`).join("")}
			<path d="M80 505H1120" stroke="#756499"/>
			<text x="80" y="565" fill="#cfb9ff" font-size="28">${escapeXml(tags.slice(0, 4).join("   ·   "))}</text>
		</g>
	</svg>`;
}
