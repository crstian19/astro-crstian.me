// A later return to an employer starts a new group in the timeline.
export function groupRoles<T extends { data: { company: string } }>(roles: T[]): T[][] {
	const groups: T[][] = [];
	for (const role of roles) {
		const last = groups.at(-1);
		if (last?.[0].data.company === role.data.company) last.push(role);
		else groups.push([role]);
	}
	return groups;
}
