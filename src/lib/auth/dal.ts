import "server-only";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createSessionClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/public";

export type AdminState =
  | { status: "unconfigured" }
  | { status: "anonymous" }
  | { status: "forbidden" }
  | { status: "needsMfaEnrollment"; userId: string }
  | { status: "needsMfaChallenge"; userId: string }
  | { status: "ok"; userId: string; email: string | undefined };

/**
 * Data Access Layer for authorization. The user is validated with the Auth
 * server (`getUser`), never trusted from the cookie alone. Admin rights
 * require membership in `admin_users` AND an aal2 (MFA) session — the same
 * rule the database enforces through RLS.
 */
export async function getAdminState(): Promise<AdminState> {
  // Always request-time, regardless of build-time configuration.
  await connection();
  if (!isSupabaseConfigured()) return { status: "unconfigured" };
  const supabase = await createSessionClient();
  const { data: userData } = await supabase.auth.getUser();
  const user = userData.user;
  if (!user) return { status: "anonymous" };

  const { data: member } = await supabase.rpc("is_admin_member");
  if (member !== true) return { status: "forbidden" };

  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aal?.currentLevel !== "aal2") {
    return aal?.nextLevel === "aal2"
      ? { status: "needsMfaChallenge", userId: user.id }
      : { status: "needsMfaEnrollment", userId: user.id };
  }
  return { status: "ok", userId: user.id, email: user.email };
}

/** Use at the top of every admin page and server action. */
export async function requireAdmin() {
  const state = await getAdminState();
  switch (state.status) {
    case "ok":
      return { userId: state.userId, email: state.email, supabase: await createSessionClient() };
    case "needsMfaEnrollment":
    case "needsMfaChallenge":
      redirect("/admin/mfa");
    case "unconfigured":
      redirect("/admin/login?error=unconfigured");
    case "forbidden":
      redirect("/admin/login?error=forbidden");
    default:
      redirect("/admin/login");
  }
}

/** For server actions that return errors instead of redirecting. */
export class AuthorizationError extends Error {}
