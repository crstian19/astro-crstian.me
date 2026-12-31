// Keep the deadline on the display clock, even on screens above 60 Hz.
export function nextSkyFrame(now: number, deadline: number, width: number) {
	const interval = 1000 / (width < 768 ? 30 : 60);
	// A quarter of a frame of slack: timestamps are rounded and jitter by a few ms.
	if (now + interval / 4 < deadline) return null;
	return now - deadline > interval
		? now + interval
		: deadline + interval;
}
