// Keep the deadline on the display clock, even on screens above 60 Hz.
export function nextSkyFrame(now: number, deadline: number, width: number) {
	const interval = 1000 / (width < 768 ? 30 : 60);
	if (now + 0.5 < deadline) return null;
	return now - deadline > interval
		? now + interval
		: deadline + interval;
}
