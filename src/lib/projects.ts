import type { CollectionEntry } from "astro:content";

type Project = CollectionEntry<"projects">;

/**
 * The projects picked by hand with `featured: <n>` in the frontmatter, in
 * that order. Drafts never show.
 */
export function featuredProjects<T extends Project>(projects: T[]): T[] {
	return projects
		.filter((p) => !p.data.draft && p.data.featured !== undefined)
		.sort((a, b) => a.data.featured! - b.data.featured! || b.data.date.getTime() - a.data.date.getTime());
}
