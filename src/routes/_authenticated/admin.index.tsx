import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { format } from "date-fns";
import { Eye, EyeOff, Pencil, Phone, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { selectClass } from "@/components/site/field";
import { WhatsAppIcon } from "@/components/site/whatsapp-icon";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { adminCarsQuery, enquiriesQuery, refreshCars, type EnquiryRow } from "@/lib/admin";
import { STATUSES, carTitle } from "@/lib/cars";
import { ENQUIRY_KINDS, type EnquiryKind } from "@/lib/enquiries";
import { formatPrice } from "@/lib/finance";
import { cn } from "@/lib/utils";

type Tab = "enquiries" | "cars";

export const Route = createFileRoute("/_authenticated/admin/")({
  validateSearch: (s: Record<string, unknown>): { tab?: Tab } => (s["tab"] === "cars" ? { tab: "cars" } : {}),
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(enquiriesQuery()),
      context.queryClient.ensureQueryData(adminCarsQuery()),
    ]),
  component: Dashboard,
});

function Dashboard() {
  const { tab = "enquiries" } = Route.useSearch();
  const { data: enquiries } = useSuspenseQuery(enquiriesQuery());
  const { data: cars } = useSuspenseQuery(adminCarsQuery());
  const newCount = enquiries.filter((e) => e.status === "new").length;

  const stats = [
    { label: "New enquiries", value: newCount },
    { label: "Cars available", value: cars.filter((c) => c.status === "available" && c.is_published).length },
    { label: "Booked", value: cars.filter((c) => c.status === "booked").length },
    { label: "Sold", value: cars.filter((c) => c.status === "sold").length },
  ];

  return (
    <>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-border bg-card p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{s.label}</p>
            <p className="font-display text-5xl font-black">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 flex gap-2 border-b border-border">
        {(["enquiries", "cars"] as const).map((t) => (
          <Link
            key={t}
            to="/admin"
            search={t === "cars" ? { tab: "cars" } : {}}
            className={cn(
              "-mb-px border-b-4 px-4 py-2 font-display text-xl font-extrabold uppercase",
              tab === t ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {t === "enquiries" ? `Enquiries${newCount ? ` (${newCount})` : ""}` : `Cars (${cars.length})`}
          </Link>
        ))}
      </div>

      <div className="mt-6">{tab === "cars" ? <CarsTab /> : <EnquiriesTab rows={enquiries} />}</div>
    </>
  );
}

function EnquiriesTab({ rows }: { rows: EnquiryRow[] }) {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<"all" | "new" | "contacted" | "closed">("all");
  const shown = rows.filter((r) => filter === "all" || r.status === filter);

  async function setStatus(id: string, status: string) {
    const { error } = await supabase.from("enquiries").update({ status }).eq("id", id);
    if (error) { toast.error("Could not update"); return; }
    await queryClient.invalidateQueries({ queryKey: ["admin", "enquiries"] });
  }

  async function remove(id: string) {
    if (!confirm("Delete this enquiry?")) return;
    const { error } = await supabase.from("enquiries").delete().eq("id", id);
    if (error) { toast.error("Could not delete"); return; }
    await queryClient.invalidateQueries({ queryKey: ["admin", "enquiries"] });
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap gap-2">
        {(["all", "new", "contacted", "closed"] as const).map((f) => (
          <Button key={f} size="sm" variant={filter === f ? "default" : "outline"} onClick={() => setFilter(f)} className="capitalize">
            {f}
          </Button>
        ))}
      </div>
      {shown.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center text-muted-foreground">
          No enquiries here yet. Requests from the website's forms will appear here.
        </div>
      ) : (
        <ul className="space-y-3">
          {shown.map((e) => {
            const details = e.details && typeof e.details === "object" && !Array.isArray(e.details) ? Object.entries(e.details) : [];
            const digits = e.phone.replace(/\D/g, "");
            const wa = digits.length === 10 ? `91${digits}` : digits;
            return (
              <li key={e.id} className={cn("rounded-xl border bg-card p-5", e.status === "new" ? "border-primary" : "border-border")}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-sm bg-accent px-2 py-0.5 text-xs font-bold uppercase text-accent-foreground">
                        {ENQUIRY_KINDS[e.kind as EnquiryKind] ?? e.kind}
                      </span>
                      <span className="text-xs text-muted-foreground">{format(new Date(e.created_at), "d MMM yyyy, h:mm a")}</span>
                    </div>
                    <p className="mt-2 text-lg font-bold">{e.name}</p>
                    <p className="text-sm text-muted-foreground">{e.phone}</p>
                    {e.car_label ? <p className="mt-1 text-sm font-semibold">Car: {e.car_label}</p> : null}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button asChild size="sm" variant="outline"><a href={`tel:${e.phone}`}><Phone /> Call</a></Button>
                    <Button asChild size="sm" className="bg-whatsapp text-whatsapp-foreground hover:bg-whatsapp/90">
                      <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer"><WhatsAppIcon /> WhatsApp</a>
                    </Button>
                    <select aria-label="Enquiry status" className={`${selectClass} h-8 w-auto`} value={e.status} onChange={(ev) => setStatus(e.id, ev.target.value)}>
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="closed">Closed</option>
                    </select>
                    <Button size="icon" variant="ghost" aria-label="Delete enquiry" onClick={() => remove(e.id)}><Trash2 /></Button>
                  </div>
                </div>
                {details.length > 0 ? (
                  <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">
                    {details.map(([k, val]) => (
                      <div key={k}><dt className="inline text-muted-foreground">{k}: </dt><dd className="inline font-semibold">{String(val)}</dd></div>
                    ))}
                  </dl>
                ) : null}
                {e.message ? <p className="mt-3 rounded-lg bg-muted p-3 text-sm">{e.message}</p> : null}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

function CarsTab() {
  const { data: cars } = useSuspenseQuery(adminCarsQuery());
  const queryClient = useQueryClient();

  async function update(id: string, patch: { status?: string; is_published?: boolean }) {
    const { error } = await supabase.from("cars").update(patch).eq("id", id);
    if (error) { toast.error("Could not update the car"); return; }
    await refreshCars(queryClient);
  }

  async function remove(id: string, label: string) {
    if (!confirm(`Remove ${label} from the website permanently?`)) return;
    const { error } = await supabase.from("cars").delete().eq("id", id);
    if (error) { toast.error("Could not delete the car"); return; }
    toast.success("Car removed");
    await refreshCars(queryClient);
  }

  if (cars.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center">
        <p className="text-muted-foreground">No cars yet.</p>
        <Button asChild className="mt-4"><Link to="/admin/cars/new"><Plus /> Add your first car</Link></Button>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {cars.map((c) => {
        const label = `${carTitle(c)} ${c.variant}`;
        return (
          <li key={c.id} className="flex flex-wrap items-center gap-4 rounded-xl border border-border bg-card p-3">
            <div className="h-16 w-24 shrink-0 overflow-hidden rounded-md bg-muted">
              {c.image ? <img src={c.image} alt="" className="h-full w-full object-cover" /> : null}
            </div>
            <div className="min-w-40 flex-1">
              <p className="font-bold">{label}</p>
              <p className="text-sm text-muted-foreground">
                {formatPrice(c.price)} · {c.km.toLocaleString("en-IN")} km · {c.fuel}
                {!c.is_published ? " · Hidden" : ""}
              </p>
            </div>
            <select aria-label={`Status of ${label}`} className={`${selectClass} h-8 w-auto`} value={c.status} onChange={(e) => update(c.id, { status: e.target.value })}>
              {STATUSES.map((s) => <option key={s} value={s}>{s[0]!.toUpperCase() + s.slice(1)}</option>)}
            </select>
            <Button
              size="icon"
              variant="ghost"
              aria-label={c.is_published ? "Hide from website" : "Show on website"}
              title={c.is_published ? "Hide from website" : "Show on website"}
              onClick={() => update(c.id, { is_published: !c.is_published })}
            >
              {c.is_published ? <Eye /> : <EyeOff />}
            </Button>
            <Button asChild size="sm" variant="outline">
              <Link to="/admin/cars/$id" params={{ id: c.id }}><Pencil /> Edit</Link>
            </Button>
            <Button size="icon" variant="ghost" aria-label={`Delete ${label}`} onClick={() => remove(c.id, label)}><Trash2 /></Button>
          </li>
        );
      })}
    </ul>
  );
}
