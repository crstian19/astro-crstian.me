import { getCollection, type CollectionEntry } from "astro:content";
import sharp from "sharp";
import { projectCard } from "@lib/project-card";

export async function getStaticPaths() {
	return (await getCollection("projects"))
		.filter(project => !project.data.draft)
		.map(({ id, data }) => ({ params: { slug: id }, props: data }));
}

export async function GET({ props }: { props: CollectionEntry<"projects">["data"] }) {
	const png = await sharp(Buffer.from(projectCard(props))).png().toBuffer();
	return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
}
