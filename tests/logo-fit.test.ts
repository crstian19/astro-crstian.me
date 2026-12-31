import { describe, expect, test } from "bun:test";
import { readdirSync } from "node:fs";
import sharp from "sharp";
import { fitLogo } from "../src/lib/logo-fit";

const SIDE = 100;
/** A 100 × 100 logo with the pixels where `inside` is true. */
const draw = (inside: (x: number, y: number) => boolean) =>
	Uint8Array.from({ length: SIDE * SIDE }, (_, i) => (inside(i % SIDE, Math.floor(i / SIDE)) ? 255 : 0));
const disc = (cx: number, cy: number, r: number) => draw((x, y) => Math.hypot(x + 0.5 - cx, y + 0.5 - cy) < r);

describe("fitLogo", () => {
	test("a drawing off to one side is moved to the centre", () => {
		const { size, x, y } = fitLogo(disc(30, 60, 20), SIDE);
		expect((0.3 - 0.5) * size + x).toBeCloseTo(0, 1);
		expect((0.6 - 0.5) * size + y).toBeCloseTo(0, 1);
	});

	test("a thin tip on top doesn't push the drawing sideways, nor far down", () => {
		// A disc with an antenna on top.
		const body = { x: 50, y: 65, r: 25 };
		const { size, x, y } = fitLogo(draw((px, py) => Math.hypot(px + 0.5 - body.x, py + 0.5 - body.y) < body.r || (px === 50 && py > 10 && py < 50)), SIDE);
		expect(Math.abs((body.x / SIDE - 0.5) * size + x)).toBeLessThan(0.02);
		expect(Math.abs((body.y / SIDE - 0.5) * size + y)).toBeLessThan(0.25);
	});

	test("the same drawing looks the same size with or without empty space around it", () => {
		const tight = fitLogo(disc(50, 50, 48), SIDE).size * 48;
		const loose = fitLogo(disc(50, 50, 16), SIDE).size * 16;
		expect(loose / tight).toBeCloseTo(1, 1);
	});

	test("an empty image doesn't break the page", () => {
		expect(fitLogo(new Uint8Array(SIDE * SIDE), SIDE)).toEqual({ size: 1, x: 0, y: 0, round: false });
	});

	test("a tile with its own background is cut to a disc", () => {
		expect(fitLogo(draw(() => true), SIDE).round).toBe(true);
		expect(fitLogo(disc(50, 50, 50), SIDE).round).toBe(false);
	});

	const dir = new URL("../src/content/projects/", import.meta.url).pathname;
	for (const slug of readdirSync(dir).filter((s) => readdirSync(dir + s).includes("logo.webp"))) {
		test(`${slug}: is centred and stays inside the ball`, async () => {
			const { data, info } = await sharp(`${dir}${slug}/logo.webp`).ensureAlpha().extractChannel(3).raw().toBuffer({ resolveWithObject: true });
			expect(info.width).toBe(info.height);
			const { size, x, y, round } = fitLogo(data, info.width);
			let reach = 0;
			const box = { left: 9, right: -9, top: 9, bottom: -9 };
			data.forEach((alpha, i) => {
				if (alpha < 40) return;
				const px = ((i % info.width) + 0.5) / info.width - 0.5;
				const py = (Math.floor(i / info.width) + 0.5) / info.width - 0.5;
				if (round && Math.hypot(px, py) > 0.5) return; // cut away
				box.left = Math.min(box.left, px * size + x);
				box.right = Math.max(box.right, px * size + x);
				box.top = Math.min(box.top, py * size + y);
				box.bottom = Math.max(box.bottom, py * size + y);
				reach = Math.max(reach, Math.hypot(px * size + x, py * size + y));
			});
			// Even margins on opposite sides, within 4% of the radius.
			expect(Math.abs(box.left + box.right) / 2).toBeLessThan(0.04);
			expect(Math.abs(box.top + box.bottom) / 2).toBeLessThan(0.04);
			expect(reach).toBeLessThan(0.87);
			expect(reach).toBeGreaterThan(0.6);
		});
	}
});
