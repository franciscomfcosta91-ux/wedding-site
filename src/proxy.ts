import { NextResponse, type NextRequest } from "next/server";
import { decideRoute } from "@/lib/routing/route-check";
import { getRoutingSnapshot } from "@/lib/routing/snapshot";
import { handleAdminRequest } from "@/lib/auth/proxy-session";

/**
 * Decide 404s and permanent redirects before rendering starts. With Cache
 * Components the prerendered shell is streamed with a 200 status, so these
 * checks cannot happen inside the page without producing soft 404s.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return handleAdminRequest(request);

  let decision = decideRoute(pathname, await getRoutingSnapshot());
  if (decision.type === "unknown") {
    // Possibly content published after the snapshot was taken.
    decision = decideRoute(pathname, await getRoutingSnapshot({ forceFresh: true }));
    if (decision.type === "unknown") {
      const snapshot = await getRoutingSnapshot();
      // Snapshot unavailable: fail open and let the page decide.
      decision = snapshot ? { type: "notFound" } : { type: "next" };
    }
  }

  switch (decision.type) {
    case "redirect":
      return NextResponse.redirect(new URL(decision.location, request.url), decision.permanent ? 308 : 307);
    case "notFound":
      // Rewrite to a path whose language segment is invalid: renders the
      // not-found UI with a genuine 404 status.
      return NextResponse.rewrite(new URL("/404", request.url));
    default:
      return NextResponse.next();
  }
}

export const config = {
  matcher: [
    // Pages only: skip Next internals, API routes, metadata files and static assets.
    "/((?!_next/|api/|favicon\\.ico|robots\\.txt|sitemap\\.xml|brand/|.*\\.[a-z0-9]+$).*)",
  ],
};
