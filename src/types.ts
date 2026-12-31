export type Page = {
	TITLE: string;
	DESCRIPTION: string;
};

export interface Site extends Page {
	AUTHOR: string;
	EMAIL: string;
}

export type Links = {
	TEXT: string;
	HREF: string;
	/** Not an Astro page (e.g. /talks, redirected to another project): load it in full, no client router. */
	RELOAD?: boolean;
	/** Shown in a menu under the link on hover and keyboard focus. Touch screens don't get it: link these pages from HREF too. */
	MENU?: { TEXT: string; HREF: string; ICON: string }[];
}[];

export type Socials = {
	NAME: string;
	/** Iconify class, e.g. icon-[ri--github-fill] */
	ICON: string;
	TEXT: string;
	HREF: string;
	REL?: string;
}[];
