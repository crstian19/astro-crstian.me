<!--
	Card in the style of the project list on the blog: the project's logo in
	grayscale (colour on hover), or a monochrome Iconify icon, top-right and
	Website / GitHub links bottom-right. The title is the card's link, stretched
	over the whole card, so the footer links can sit inside it.
-->
<script lang="ts">
	import type { CollectionEntry } from "astro:content";
	import { githubRepo } from "@lib/github";
	import type { CardLogo } from "@lib/logos";
	import { cn, formatDate } from "@lib/utils";

	type Props = {
		/** `cardLogo` (from withCardLogos) is the logo resized for the card. */
		entry: CollectionEntry<"projects"> & { cardLogo?: CardLogo };
		pill?: boolean;
		featured?: boolean;
		class?: string;
	};

	let { entry, pill = false, featured = false, class: className }: Props = $props();

	const project = $derived(entry.data);
	const href = $derived(`/${entry.collection}/${entry.id}`);
	const repo = $derived(githubRepo(project.repoUrl));
	const logo = $derived(entry.cardLogo);
</script>

<!--
	GitHub stars or forks, as on the blog's project list. Rendered with the
	build-time value; /js/github-counts.js counts it up and refreshes it.
-->
{#snippet count(label: string, value: number, kind: "stars" | "forks" | "pulls" | "downloads")}
	<span class="flex items-baseline gap-2">
		<span class="text-[11px] uppercase tracking-wide font-medium text-muted-foreground">{label}</span>
		<span class="font-semibold text-lg tabular-nums" data-gh-count={kind} data-gh-repo={repo} data-value={value}>
			{value}
		</span>
	</span>
{/snippet}

<div class={cn("panel panel-hover group flex flex-col h-full overflow-hidden", featured ? "p-7 sm:p-9" : "p-6", className)}>
	{#if featured}
		<div
			class="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full opacity-40 blur-3xl transition-opacity duration-500 group-hover:opacity-70"
			style="background: radial-gradient(circle, oklch(var(--brand) / 0.6), transparent 70%)"
			aria-hidden="true"
		></div>
	{/if}
	{#if featured}
		<span
			class="featured-index pointer-events-none absolute -bottom-10 right-4 font-serif font-semibold leading-none select-none text-[11rem] sm:text-[14rem]"
			aria-hidden="true"
		>
			01
		</span>
	{/if}

	<div class="relative flex items-start justify-between gap-4">
		<span class="flex flex-wrap items-center gap-2 font-mono text-xs text-muted-foreground pt-1">
			{#if pill}<span class="tag">project</span>{/if}
			{#if featured}<span class="tag !border-primary/40 !bg-primary/10 !text-primary">Featured</span>{/if}
			{formatDate(project.date)}
		</span>
		{#if project.logo}
			<!-- Real project logo: grayscale at rest, in colour on hover (.project-logo). -->
			<img
				src={logo?.src ?? project.logo.src}
				srcset={logo?.srcset}
				sizes={featured ? "(min-width: 640px) 80px, 64px" : "48px"}
				alt=""
				width={logo?.width ?? project.logo.width}
				height={logo?.height ?? project.logo.height}
				loading="lazy"
				decoding="async"
				class={cn("project-logo shrink-0 object-contain", featured ? "size-16 sm:size-20" : "size-12")}
			/>
		{:else if project.icon}
			<span
				class={cn(
					project.icon,
					"shrink-0 text-muted-foreground transition-all duration-300 group-hover:text-primary group-hover:rotate-6",
					featured ? "size-14 sm:size-16" : "size-10",
				)}
				aria-hidden="true"
			></span>
		{/if}
	</div>

	<a
		{href}
		class={cn(
			"relative mt-3 font-serif font-medium tracking-tight transition-colors group-hover:text-primary",
			"after:absolute after:inset-0 after:content-[''] focus-visible:outline-hidden",
			featured ? "text-3xl sm:text-4xl" : "text-xl",
		)}
	>
		{project.title}
	</a>
	<p class={cn("relative mt-2 text-muted-foreground text-pretty", featured ? "text-base sm:text-lg max-w-xl" : "text-sm line-clamp-3")}>
		{project.summary}
	</p>

	{#if featured && project.flow}
		<ol class="relative my-auto grid grid-cols-2 sm:grid-cols-4 gap-3 py-7" aria-label="How it works">
			{#each project.flow as step, i}
				<li class="border-t border-primary/40 pt-3">
					<span class="block text-xs font-mono text-primary mb-2" aria-hidden="true">0{i + 1}</span>
					{step}
				</li>
			{/each}
		</ol>
	{/if}

	<ul class="relative mt-auto pt-5 flex flex-wrap gap-1.5">
		{#each project.tags.slice(0, featured ? 8 : 4) as tag}
			<li class="tag">{tag}</li>
		{/each}
	</ul>

	{#if repo || project.demoUrl}
		<div class="relative mt-4 pt-4 border-t border-foreground/10 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
			{#if repo}
				<div class="flex flex-wrap items-center gap-x-4 gap-y-1">
					{@render count("Stars", project.stars, "stars")}
					{@render count("Forks", project.forks, "forks")}
					{#if project.pulls !== undefined}{@render count("Pulls", project.pulls, "pulls")}{/if}
					{#if project.downloads !== undefined}{@render count("Downloads", project.downloads, "downloads")}{/if}
				</div>
			{:else}
				<span></span>
			{/if}
			<!-- z-10 lifts the links above the title's stretched link. -->
			<div class="relative z-10 flex items-center gap-4 text-sm text-muted-foreground">
				{#if project.demoUrl}
					<a href={project.demoUrl} target="_blank" rel="noopener" class="hit flex items-center gap-1 hover:text-primary transition-colors">
						<span class="icon-[ph--globe] size-4" aria-hidden="true"></span>
						Website
					</a>
				{/if}
				{#if project.repoUrl}
					<a href={project.repoUrl} target="_blank" rel="noopener" class="hit flex items-center gap-1 hover:text-primary transition-colors">
						<span class="icon-[simple-icons--github] size-4" aria-hidden="true"></span>
						GitHub
					</a>
				{/if}
			</div>
		</div>
	{/if}
</div>
