import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../src/scripts/stars.js", import.meta.url), "utf8");

const element = () => {
	const attributes = new Set<string>();
	return {
		toggleAttribute: (name: string, on: boolean) => void (on ? attributes.add(name) : attributes.delete(name)),
		hidden: () => attributes.has("data-hide-stars"),
	};
};

/** Runs the script on a fake page, with `storage` as localStorage. */
function load(storage: Pick<Storage, "getItem" | "setItem" | "removeItem">) {
	const root = element();
	const document = Object.assign(new EventTarget(), { documentElement: root });
	const window = Object.assign(new EventTarget(), {}) as EventTarget & { __stars: { set(hide: boolean): void } };
	new Function("window", "document", "localStorage", source)(window, document, storage);
	return { root, document, window };
}

const memory = (initial: Record<string, string> = {}) => {
	const map = new Map(Object.entries(initial));
	return { map, getItem: (k: string) => map.get(k) ?? null, setItem: (k: string, v: string) => void map.set(k, v), removeItem: (k: string) => void map.delete(k) };
};

test("stars show by default", () => {
	expect(load(memory()).root.hidden()).toBe(false);
});

test("the choice is remembered on the next visit, in both directions", () => {
	const storage = memory();
	load(storage).window.__stars.set(true);
	const next = load(storage);
	expect(next.root.hidden()).toBe(true);
	next.window.__stars.set(false);
	expect(load(storage).root.hidden()).toBe(false);
});

test("the button still works when storage is blocked", () => {
	const blocked = () => {
		throw new Error("blocked");
	};
	const { root, window } = load({ getItem: blocked, setItem: blocked, removeItem: blocked });
	window.__stars.set(true);
	expect(root.hidden()).toBe(true);
});

test("the choice is on the next page before it is swapped in", () => {
	const { document } = load(memory({ stars: "off" }));
	const next = element();
	document.dispatchEvent(Object.assign(new Event("astro:before-swap"), { newDocument: { documentElement: next } }));
	expect(next.hidden()).toBe(true);
});

test("follows a change made in another tab", () => {
	const { root, window } = load(memory());
	window.dispatchEvent(Object.assign(new Event("storage"), { key: "stars", newValue: "off" }));
	expect(root.hidden()).toBe(true);
	window.dispatchEvent(Object.assign(new Event("storage"), { key: null, newValue: null }));
	expect(root.hidden()).toBe(false);
});
