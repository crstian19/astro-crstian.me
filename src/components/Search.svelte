<script lang="ts">
	import type { CollectionEntry } from "astro:content";
	import { projectIndex } from "@lib/project-search";
	import ArrowCard from "@components/ArrowCard.svelte";
	import type { CardLogo } from "@lib/logos";

	type Props = {
		data: (CollectionEntry<"projects"> & { cardLogo?: CardLogo })[];
	};

	let { data }: Props = $props();

	let query = $state("");

	const search = $derived(projectIndex(data));
	const results = $derived(search(query));
</script>

<div class="flex flex-col">
	<label class="mb-3 font-medium" for="project-search">Project name, keyword or technology</label>
	<div class="relative">
		<input
			name="search"
			type="search" id="project-search" aria-describedby="search-status"
			bind:value={query}
			autocomplete="off"
			spellcheck={false}
			placeholder="Try Prometheus or Go"
			class="w-full px-4 py-3.5 pl-11 rounded-2xl outline-hidden text-lg text-foreground bg-background/50 backdrop-blur-md border border-border placeholder:text-muted-foreground focus:border-primary transition-colors"
		/>
		<svg aria-hidden="true" class="absolute size-5 left-4 top-1/2 -translate-y-1/2 stroke-current text-muted-foreground">
			<use href="/ui.svg#search" />
		</svg>
	</div>
	<p id="search-status" class="mt-4 text-sm text-muted-foreground" aria-live="polite" aria-atomic="true">
		{#if query.trim().length < 2}
			Enter at least two characters.
		{:else if results.length === 0}
			No projects found for “{query.trim()}”. Try another name or technology.
		{:else}
			{results.length} {results.length === 1 ? "project" : "projects"} found for “{query.trim()}”.
		{/if}
	</p>
	{#if results.length}
		<div class="mt-6">
			<ul class="grid gap-4 sm:grid-cols-2">
				{#each results as result (result.id)}
					<li>
						<ArrowCard entry={result} pill={true} />
					</li>
				{/each}
			</ul>
		</div>
	{/if}
</div>
