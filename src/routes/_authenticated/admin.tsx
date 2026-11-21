import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, Outlet, useNavigate } from "@tanstack/react-router";
import { LogOut, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Showroom admin | Ranch Car Bazar" },
      { name: "description", content: "Manage cars and customer enquiries." },
      { property: "og:title", content: "Showroom admin | Ranch Car Bazar" },
      { property: "og:description", content: "Manage cars and customer enquiries." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  beforeLoad: async ({ context }) => {
    const { data } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.user.id)
      .eq("role", "admin")
      .maybeSingle();
    return { isAdmin: Boolean(data) };
  },
  component: AdminLayout,
});

function useSignOut() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  };
}

function AdminLayout() {
  const { isAdmin, user } = Route.useRouteContext();
  const signOut = useSignOut();

  if (!isAdmin) {
    return (
      <section className="mx-auto max-w-lg px-4 py-20 text-center">
        <p className="font-display text-4xl font-black uppercase">No admin access</p>
        <p className="mt-3 text-muted-foreground">
          You're signed in as {user.email}, but this account can't manage the showroom. Ask the owner to give you access.
        </p>
        <Button className="mt-6" variant="outline" onClick={signOut}>
          <LogOut /> Sign out
        </Button>
      </section>
    );
  }

  return (
    <div className="bg-muted/40">
      <div className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Showroom admin</p>
            <p className="text-sm text-muted-foreground">{user.email}</p>
          </div>
          <div className="flex gap-2">
            <Button asChild variant="outline">
              <Link to="/admin">Dashboard</Link>
            </Button>
            <Button asChild>
              <Link to="/admin/cars/new"><Plus /> Add car</Link>
            </Button>
            <Button variant="ghost" onClick={signOut}>
              <LogOut /> Sign out
            </Button>
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <Outlet />
      </div>
    </div>
  );
}
