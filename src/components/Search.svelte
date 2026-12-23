<script lang="ts">
	import type { CollectionEntry } from "astro:content";
	import Fuse from "fuse.js";
	import ArrowCard from "@components/ArrowCard.svelte";
	import type { CardLogo } from "@lib/logos";

	type Props = {
		data: (CollectionEntry<"projects"> & { cardLogo?: CardLogo })[];
	};

	let { data }: Props = $props();

	let query = $state("");

	const fuse = $derived(
		new Fuse(data, {
			keys: ["slug", "data.title", "data.summary", "data.tags"],
			includeMatches: true,
			minMatchCharLength: 2,
			threshold: 0.4,
		}),
	);

	const results = $derived(query.length < 2 ? [] : fuse.search(query).map((result) => result.item));
</script>

<div class="flex flex-col">
	<div class="relative">
		<input
			name="search"
			type="text"
			bind:value={query}
			autocomplete="off"
			spellcheck={false}
			placeholder="What are you looking for?"
			class="w-full px-4 py-3.5 pl-11 rounded-2xl outline-hidden text-lg text-foreground bg-background/50 backdrop-blur-md border border-border placeholder:text-muted-foreground focus:border-primary transition-colors"
		/>
		<svg class="absolute size-5 left-4 top-1/2 -translate-y-1/2 stroke-current text-muted-foreground">
			<use href="/ui.svg#search" />
		</svg>
	</div>
	{#if results.length >= 1}
		<div class="mt-8">
			<div class="mb-3 font-mono text-xs text-muted-foreground">
				Found {results.length} results for '{query}'
			</div>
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
