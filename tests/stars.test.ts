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

test("stars are hidden by default", () => {
	expect(load(memory()).root.hidden()).toBe(true);
});

test("turning the stars on is remembered on the next visit", () => {
	const storage = memory();
	load(storage).window.__stars.set(false);
	expect(storage.map.get("stars")).toBe("on");
	expect(load(storage).root.hidden()).toBe(false);
});

test("turning the stars off clears the stored choice", () => {
	const storage = memory({ stars: "on" });
	load(storage).window.__stars.set(true);
	expect(storage.map.has("stars")).toBe(false);
	expect(load(storage).root.hidden()).toBe(true);
});

test("the button still works when storage is blocked", () => {
	const blocked = () => {
		throw new Error("blocked");
	};
	const { root, window } = load({ getItem: blocked, setItem: blocked, removeItem: blocked });
	expect(root.hidden()).toBe(true);
	window.__stars.set(false);
	expect(root.hidden()).toBe(false);
	window.__stars.set(true);
	expect(root.hidden()).toBe(true);
});

test("the next page has the choice before it is swapped in", () => {
	const on = load(memory({ stars: "on" }));
	const shown = element();
	on.document.dispatchEvent(Object.assign(new Event("astro:before-swap"), { newDocument: { documentElement: shown } }));
	expect(shown.hidden()).toBe(false);

	const off = load(memory());
	const hidden = element();
	off.document.dispatchEvent(Object.assign(new Event("astro:before-swap"), { newDocument: { documentElement: hidden } }));
	expect(hidden.hidden()).toBe(true);
});

test("follows a change made in another tab", () => {
	const { root, window } = load(memory());
	window.dispatchEvent(Object.assign(new Event("storage"), { key: "stars", newValue: "on" }));
	expect(root.hidden()).toBe(false);
	window.dispatchEvent(Object.assign(new Event("storage"), { key: "stars", newValue: "off" }));
	expect(root.hidden()).toBe(true);
	window.dispatchEvent(Object.assign(new Event("storage"), { key: "stars", newValue: "on" }));
	window.dispatchEvent(Object.assign(new Event("storage"), { key: null, newValue: null }));
	expect(root.hidden()).toBe(true);
});
