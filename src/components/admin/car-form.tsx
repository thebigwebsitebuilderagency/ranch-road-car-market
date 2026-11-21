import { ImagePlus } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Field, selectClass } from "@/components/site/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { CAR_PHOTO_BUCKET } from "@/lib/car-images";
import { BODY_TYPES, FUEL_TYPES, STATUSES, TRANSMISSIONS, slugify, type Car } from "@/lib/cars";
import { formatPrice } from "@/lib/finance";

export type CarFormValues = {
  make: string;
  model: string;
  variant: string;
  year: string;
  price: string;
  km: string;
  fuel: string;
  transmission: string;
  body: string;
  owners: string;
  color: string;
  registration: string;
  insurance: string;
  highlights: string;
  featured: boolean;
  status: string;
  is_published: boolean;
  image_url: string;
};

const thisYear = new Date().getFullYear();

function initialValues(car?: Car | null): CarFormValues {
  return {
    make: car?.make ?? "",
    model: car?.model ?? "",
    variant: car?.variant ?? "",
    year: car ? String(car.year) : String(thisYear - 3),
    price: car ? String(car.price) : "",
    km: car ? String(car.km) : "",
    fuel: car?.fuel ?? "Petrol",
    transmission: car?.transmission ?? "Manual",
    body: car?.body ?? "Hatchback",
    owners: car ? String(car.owners) : "1",
    color: car?.color ?? "",
    registration: car?.registration ?? "JH-01",
    insurance: car?.insurance ?? "",
    highlights: car?.highlights.join("\n") ?? "",
    featured: car?.featured ?? false,
    status: car?.status ?? "available",
    is_published: car?.is_published ?? true,
    image_url: car?.image_url ?? "",
  };
}

export function CarForm({ car, onSaved }: { car?: Car | null; onSaved: (id: string) => void }) {
  const [v, setV] = useState<CarFormValues>(() => initialValues(car));
  const [preview, setPreview] = useState<string>(car?.image ?? "");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof CarFormValues>(key: K, value: CarFormValues[K]) => setV((prev) => ({ ...prev, [key]: value }));

  async function onPhoto(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose a photo file.");
      return;
    }
    setUploading(true);
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
    const path = `${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage.from(CAR_PHOTO_BUCKET).upload(path, file, { contentType: file.type });
    setUploading(false);
    if (error) {
      toast.error("Photo upload failed. Try a smaller photo.");
      return;
    }
    set("image_url", path);
    setPreview(URL.createObjectURL(file));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const year = Number(v.year);
    const price = Number(v.price);
    const km = Number(v.km || 0);
    const owners = Number(v.owners || 1);
    if (!v.make.trim() || !v.model.trim()) { toast.error("Make and model are required."); return; }
    if (!Number.isInteger(year) || year < 1990 || year > thisYear + 1) { toast.error("Enter a valid model year."); return; }
    if (!Number.isFinite(price) || price <= 0) { toast.error("Enter the price in rupees, e.g. 525000."); return; }

    const payload = {
      make: v.make.trim(),
      model: v.model.trim(),
      variant: v.variant.trim(),
      year,
      price: Math.round(price),
      km: Math.max(0, Math.round(km)),
      fuel: v.fuel,
      transmission: v.transmission,
      body: v.body,
      owners: Math.max(1, Math.round(owners)),
      color: v.color.trim(),
      registration: v.registration.trim(),
      insurance: v.insurance.trim(),
      highlights: v.highlights.split("\n").map((h) => h.trim()).filter(Boolean),
      featured: v.featured,
      status: v.status,
      is_published: v.is_published,
      image_url: v.image_url,
    };

    setSaving(true);
    try {
      if (car) {
        const { error } = await supabase.from("cars").update(payload).eq("id", car.id);
        if (error) throw error;
        toast.success("Car updated");
        onSaved(car.id);
      } else {
        const slug = `${slugify(`${payload.make} ${payload.model} ${payload.variant} ${payload.year}`)}-${crypto.randomUUID().slice(0, 4)}`;
        const { data, error } = await supabase.from("cars").insert({ ...payload, slug }).select("id").single();
        if (error) throw error;
        toast.success("Car added to the website");
        onSaved(data.id);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save the car");
    } finally {
      setSaving(false);
    }
  }

  const priceHint = Number(v.price) > 0 ? `Shows as ${formatPrice(Number(v.price))}` : "Full amount in rupees";

  return (
    <form onSubmit={onSubmit} className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <div className="space-y-6 rounded-2xl border border-border bg-card p-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Make" htmlFor="car-make"><Input id="car-make" value={v.make} onChange={(e) => set("make", e.target.value)} placeholder="Maruti Suzuki" /></Field>
          <Field label="Model" htmlFor="car-model"><Input id="car-model" value={v.model} onChange={(e) => set("model", e.target.value)} placeholder="Swift" /></Field>
          <Field label="Variant" htmlFor="car-variant"><Input id="car-variant" value={v.variant} onChange={(e) => set("variant", e.target.value)} placeholder="VXI" /></Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Model year" htmlFor="car-year"><Input id="car-year" inputMode="numeric" value={v.year} onChange={(e) => set("year", e.target.value.replace(/\D/g, ""))} /></Field>
          <Field label="Price (₹)" htmlFor="car-price">
            <Input id="car-price" inputMode="numeric" value={v.price} onChange={(e) => set("price", e.target.value.replace(/\D/g, ""))} placeholder="525000" />
            <p className="text-xs text-muted-foreground">{priceHint}</p>
          </Field>
          <Field label="Km driven" htmlFor="car-km"><Input id="car-km" inputMode="numeric" value={v.km} onChange={(e) => set("km", e.target.value.replace(/\D/g, ""))} /></Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-4">
          <Field label="Fuel" htmlFor="car-fuel">
            <select id="car-fuel" className={selectClass} value={v.fuel} onChange={(e) => set("fuel", e.target.value)}>
              {FUEL_TYPES.map((f) => <option key={f}>{f}</option>)}
            </select>
          </Field>
          <Field label="Gearbox" htmlFor="car-trans">
            <select id="car-trans" className={selectClass} value={v.transmission} onChange={(e) => set("transmission", e.target.value)}>
              {TRANSMISSIONS.map((t) => <option key={t}>{t}</option>)}
            </select>
          </Field>
          <Field label="Body type" htmlFor="car-body">
            <select id="car-body" className={selectClass} value={v.body} onChange={(e) => set("body", e.target.value)}>
              {BODY_TYPES.map((b) => <option key={b}>{b}</option>)}
            </select>
          </Field>
          <Field label="Owners" htmlFor="car-owners"><Input id="car-owners" inputMode="numeric" value={v.owners} onChange={(e) => set("owners", e.target.value.replace(/\D/g, ""))} /></Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Colour" htmlFor="car-color"><Input id="car-color" value={v.color} onChange={(e) => set("color", e.target.value)} /></Field>
          <Field label="Registration" htmlFor="car-reg"><Input id="car-reg" value={v.registration} onChange={(e) => set("registration", e.target.value)} placeholder="JH-01" /></Field>
          <Field label="Insurance" htmlFor="car-ins"><Input id="car-ins" value={v.insurance} onChange={(e) => set("insurance", e.target.value)} placeholder="Comprehensive till Aug 2027" /></Field>
        </div>
        <Field label="Highlights (one per line)" htmlFor="car-highlights">
          <Textarea id="car-highlights" rows={4} value={v.highlights} onChange={(e) => set("highlights", e.target.value)} placeholder={"Single owner\nFull service history"} />
        </Field>
      </div>

      <div className="space-y-6">
        <div className="rounded-2xl border border-border bg-card p-6">
          <p className="font-semibold">Photo</p>
          <label htmlFor="car-photo" className="mt-3 flex aspect-[4/3] cursor-pointer items-center justify-center overflow-hidden rounded-lg border-2 border-dashed border-border bg-muted text-muted-foreground hover:border-primary">
            {preview ? (
              <img src={preview} alt="Car photo preview" className="h-full w-full object-cover" />
            ) : (
              <span className="flex flex-col items-center gap-2 text-sm"><ImagePlus className="h-8 w-8" /> Click to upload</span>
            )}
          </label>
          <input id="car-photo" type="file" accept="image/*" className="sr-only" onChange={(e) => onPhoto(e.target.files?.[0])} />
          <p className="mt-2 text-xs text-muted-foreground">{uploading ? "Uploading…" : "JPG or PNG, up to 10 MB."}</p>
        </div>
        <div className="space-y-4 rounded-2xl border border-border bg-card p-6">
          <Field label="Status" htmlFor="car-status">
            <select id="car-status" className={selectClass} value={v.status} onChange={(e) => set("status", e.target.value)}>
              {STATUSES.map((s) => <option key={s} value={s}>{s[0]!.toUpperCase() + s.slice(1)}</option>)}
            </select>
          </Field>
          <label className="flex items-center justify-between gap-3 text-sm font-semibold">
            Show on website
            <Switch checked={v.is_published} onCheckedChange={(c) => set("is_published", c)} />
          </label>
          <label className="flex items-center justify-between gap-3 text-sm font-semibold">
            Feature on home page
            <Switch checked={v.featured} onCheckedChange={(c) => set("featured", c)} />
          </label>
        </div>
        <Button type="submit" size="lg" className="w-full" disabled={saving || uploading}>
          {saving ? "Saving…" : car ? "Save changes" : "Add car"}
        </Button>
      </div>
    </form>
  );
}
