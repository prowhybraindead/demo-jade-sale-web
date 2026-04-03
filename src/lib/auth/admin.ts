import { createClient } from "@/lib/supabase/server";

interface AdminAuthResult {
	userId: string;
	email: string | null;
	fullName: string | null;
}

export async function requireAdmin(): Promise<
	| { ok: true; data: AdminAuthResult }
	| { ok: false; response: Response }
> {
	const supabase = await createClient();

	const {
		data: { user },
		error: userError,
	} = await supabase.auth.getUser();

	if (userError || !user) {
		return {
			ok: false,
			response: Response.json({ error: "Unauthorized" }, { status: 401 }),
		};
	}

	const metadataRole = user.app_metadata?.role;
	const metadataSuperAdmin = Boolean(user.app_metadata?.is_super_admin);

	const { data: profile, error: profileError } = await supabase
		.from("profiles")
		.select("role, is_super_admin, full_name")
		.eq("id", user.id)
		.maybeSingle();

	const isAdmin =
		metadataSuperAdmin ||
		metadataRole === "admin" ||
		profile?.is_super_admin ||
		profile?.role === "admin";

	if (profileError || !isAdmin) {
		return {
			ok: false,
			response: Response.json({ error: "Forbidden" }, { status: 403 }),
		};
	}

	return {
		ok: true,
		data: {
			userId: user.id,
			email: user.email ?? null,
			fullName: profile?.full_name ?? null,
		},
	};
}
