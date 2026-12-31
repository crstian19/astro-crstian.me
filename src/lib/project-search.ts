import Fuse from "fuse.js";

export function projectIndex<T extends { id: string }>(data: T[]) {
	const index = new Fuse(data, {
		keys: ["id", "data.title", "data.summary", "data.tags"],
		minMatchCharLength: 2,
		threshold: 0.4,
	});
	return (input: string) => {
		const query = input.trim();
		return query.length < 2 ? [] : index.search(query).map(({ item }) => item);
	};
}
