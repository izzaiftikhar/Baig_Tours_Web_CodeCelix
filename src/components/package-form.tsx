"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Card } from "./ui";
import { Field, MediaUploader, SelectInput, SeoFieldset, StringListEditor, TextArea, TextInput } from "./forms";
import { useToast } from "./toast";
import { packageService } from "@/lib/services/packages";
import { ALL_DESTINATIONS, DESTINATIONS, PackageInput, TOUR_CATEGORIES, TourPackage } from "@/lib/types";
import { errorMessage, slugify } from "@/lib/utils";

export const emptyPackage: PackageInput = {
  title: "",
  slug: "",
  category: TOUR_CATEGORIES[0],
  destination: "Hunza",
  tourType: "Domestic",
  price: 0,
  discountPrice: null,
  durationDays: 3,
  durationNights: 2,
  availableSeats: 10,
  departureDate: "",
  returnDate: "",
  pickupLocation: "",
  hotelInfo: "",
  transportDetails: "",
  mealsIncluded: "",
  description: "",
  highlights: [""],
  included: [""],
  excluded: [""],
  itinerary: [{ day: 1, title: "", description: "" }],
  faqs: [],
  featuredImage: null,
  gallery: [],
  videos: [],
  isFeatured: false,
  status: "draft",
  seo: { metaTitle: "", metaDescription: "", keywords: "", canonicalUrl: "" },
};

type Errors = Partial<Record<string, string>>;

function validate(f: PackageInput): Errors {
  const e: Errors = {};
  if (!f.title.trim()) e.title = "Title is required.";
  if (!f.slug.trim()) e.slug = "Slug is required.";
  else if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(f.slug)) e.slug = "Use lowercase letters, numbers and hyphens only.";
  if (!(f.price > 0)) e.price = "Enter a price greater than 0.";
  if (f.discountPrice !== null && f.discountPrice !== undefined && (f.discountPrice <= 0 || f.discountPrice >= f.price)) e.discountPrice = "Discount price must be lower than the regular price.";
  if (!(f.durationDays >= 1)) e.durationDays = "At least 1 day.";
  if (f.availableSeats < 0) e.availableSeats = "Seats cannot be negative.";
  if (!f.departureDate) e.departureDate = "Departure date is required.";
  if (!f.returnDate) e.returnDate = "Return date is required.";
  else if (f.departureDate && f.returnDate < f.departureDate) e.returnDate = "Return date must be after departure.";
  if (!f.description.trim()) e.description = "Description is required.";
  return e;
}

const clean = (a: string[]) => a.map((s) => s.trim()).filter(Boolean);

export function PackageForm({ initial, id }: { initial: PackageInput; id?: number }) {
  const router = useRouter();
  const { toast } = useToast();
  const [form, setForm] = useState<PackageInput>(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [slugTouched, setSlugTouched] = useState(!!id);
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof PackageInput>(k: K, v: PackageInput[K]) => setForm((f) => ({ ...f, [k]: v }));

  async function submit(e: FormEvent, status: TourPackage["status"]) {
    e.preventDefault();
    const payload: PackageInput = {
      ...form,
      status,
      highlights: clean(form.highlights),
      included: clean(form.included),
      excluded: clean(form.excluded),
      itinerary: form.itinerary.filter((d) => d.title.trim() || d.description.trim()).map((d, i) => ({ ...d, day: i + 1 })),
      faqs: form.faqs.filter((f) => f.question.trim() && f.answer.trim()),
    };
    const errs = validate(payload);
    setErrors(errs);
    if (Object.keys(errs).length) {
      toast("Please fix the highlighted fields.", "error");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setSaving(true);
    try {
      if (id) await packageService.update(id, payload);
      else await packageService.create(payload);
      toast(id ? "Package updated." : "Package created.");
      router.push("/admin/packages");
    } catch (err) {
      toast(errorMessage(err), "error");
      setSaving(false);
    }
  }

  return (
    <form onSubmit={(e) => submit(e, form.status)} noValidate className="space-y-6">
      <Card title="Basic information">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Package title" required error={errors.title} className="sm:col-span-2">
            <TextInput
              value={form.title}
              error={errors.title}
              onChange={(e) => {
                set("title", e.target.value);
                if (!slugTouched) set("slug", slugify(e.target.value));
              }}
            />
          </Field>
          <Field label="Slug (URL)" required error={errors.slug} hint="Used in the public URL, e.g. /tours/hunza-valley-family-tour">
            <TextInput value={form.slug} error={errors.slug} onChange={(e) => { setSlugTouched(true); set("slug", e.target.value); }} />
          </Field>
          <Field label="Category" required>
            <SelectInput value={form.category} onChange={(e) => set("category", e.target.value)}>
              {TOUR_CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </SelectInput>
          </Field>
          <Field label="Destination" required>
            <SelectInput
              value={form.destination}
              onChange={(e) => {
                const d = e.target.value;
                set("destination", d);
                set("tourType", (DESTINATIONS.Pakistan as readonly string[]).includes(d) ? "Domestic" : "International");
              }}
            >
              <optgroup label="Pakistan">
                {DESTINATIONS.Pakistan.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </optgroup>
              <optgroup label="International">
                {DESTINATIONS.International.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </optgroup>
              {!ALL_DESTINATIONS.includes(form.destination) && form.destination && <option>{form.destination}</option>}
            </SelectInput>
          </Field>
          <Field label="Tour type">
            <SelectInput value={form.tourType} onChange={(e) => set("tourType", e.target.value as PackageInput["tourType"])}>
              <option>Domestic</option>
              <option>International</option>
            </SelectInput>
          </Field>
          <label className="flex items-center gap-2 self-end pb-2 text-sm text-slate-700">
            <input type="checkbox" checked={form.isFeatured} onChange={(e) => set("isFeatured", e.target.checked)} className="h-4 w-4 rounded border-slate-300 text-brand-600" />
            Show in &ldquo;Featured Tour Packages&rdquo; on the homepage
          </label>
        </div>
      </Card>

      <Card title="Pricing, duration & dates">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Price (PKR)" required error={errors.price}>
            <TextInput type="number" min={0} value={form.price || ""} error={errors.price} onChange={(e) => set("price", Number(e.target.value))} />
          </Field>
          <Field label="Discount price (PKR)" error={errors.discountPrice} hint="Leave empty for no discount">
            <TextInput type="number" min={0} value={form.discountPrice ?? ""} error={errors.discountPrice} onChange={(e) => set("discountPrice", e.target.value === "" ? null : Number(e.target.value))} />
          </Field>
          <Field label="Available seats" required error={errors.availableSeats}>
            <TextInput type="number" min={0} value={form.availableSeats} error={errors.availableSeats} onChange={(e) => set("availableSeats", Number(e.target.value))} />
          </Field>
          <Field label="Duration (days)" required error={errors.durationDays}>
            <TextInput type="number" min={1} value={form.durationDays} error={errors.durationDays} onChange={(e) => set("durationDays", Number(e.target.value))} />
          </Field>
          <Field label="Duration (nights)">
            <TextInput type="number" min={0} value={form.durationNights} onChange={(e) => set("durationNights", Number(e.target.value))} />
          </Field>
          <div className="hidden lg:block" />
          <Field label="Departure date" required error={errors.departureDate}>
            <TextInput type="date" value={form.departureDate} error={errors.departureDate} onChange={(e) => set("departureDate", e.target.value)} />
          </Field>
          <Field label="Return date" required error={errors.returnDate}>
            <TextInput type="date" value={form.returnDate} min={form.departureDate} error={errors.returnDate} onChange={(e) => set("returnDate", e.target.value)} />
          </Field>
          <Field label="Pickup location">
            <TextInput value={form.pickupLocation} onChange={(e) => set("pickupLocation", e.target.value)} />
          </Field>
        </div>
      </Card>

      <Card title="Tour details">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Hotel information">
            <TextArea value={form.hotelInfo} onChange={(e) => set("hotelInfo", e.target.value)} />
          </Field>
          <Field label="Transportation details">
            <TextArea value={form.transportDetails} onChange={(e) => set("transportDetails", e.target.value)} />
          </Field>
          <Field label="Meals included" className="sm:col-span-2">
            <TextInput value={form.mealsIncluded} onChange={(e) => set("mealsIncluded", e.target.value)} placeholder="e.g. Breakfast & Dinner" />
          </Field>
          <Field label="Tour description" required error={errors.description} className="sm:col-span-2">
            <TextArea rows={6} value={form.description} error={errors.description} onChange={(e) => set("description", e.target.value)} />
          </Field>
          <StringListEditor label="Highlights" items={form.highlights} onChange={(v) => set("highlights", v)} placeholder="e.g. Visit Attabad Lake" />
          <div className="grid gap-4">
            <StringListEditor label="Included services" items={form.included} onChange={(v) => set("included", v)} />
            <StringListEditor label="Excluded services" items={form.excluded} onChange={(v) => set("excluded", v)} />
          </div>
        </div>
      </Card>

      <Card title="Day-by-day itinerary">
        <div className="space-y-4">
          {form.itinerary.map((d, i) => (
            <div key={i} className="rounded-lg border border-slate-200 p-4">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-800">Day {i + 1}</p>
                <Button type="button" variant="ghost" size="sm" className="text-red-600" onClick={() => set("itinerary", form.itinerary.filter((_, j) => j !== i))}>
                  Remove
                </Button>
              </div>
              <div className="grid gap-3">
                <TextInput placeholder="Day title" aria-label={`Day ${i + 1} title`} value={d.title} onChange={(e) => set("itinerary", form.itinerary.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} />
                <TextArea placeholder="What happens on this day" aria-label={`Day ${i + 1} description`} value={d.description} onChange={(e) => set("itinerary", form.itinerary.map((x, j) => (j === i ? { ...x, description: e.target.value } : x)))} />
              </div>
            </div>
          ))}
          <Button type="button" variant="secondary" size="sm" onClick={() => set("itinerary", [...form.itinerary, { day: form.itinerary.length + 1, title: "", description: "" }])}>
            + Add day
          </Button>
        </div>
      </Card>

      <Card title="Frequently asked questions">
        <div className="space-y-3">
          {form.faqs.map((f, i) => (
            <div key={i} className="grid gap-2 rounded-lg border border-slate-200 p-3">
              <TextInput placeholder="Question" aria-label={`FAQ ${i + 1} question`} value={f.question} onChange={(e) => set("faqs", form.faqs.map((x, j) => (j === i ? { ...x, question: e.target.value } : x)))} />
              <TextArea placeholder="Answer" aria-label={`FAQ ${i + 1} answer`} value={f.answer} onChange={(e) => set("faqs", form.faqs.map((x, j) => (j === i ? { ...x, answer: e.target.value } : x)))} />
              <div>
                <Button type="button" variant="ghost" size="sm" className="text-red-600" onClick={() => set("faqs", form.faqs.filter((_, j) => j !== i))}>
                  Remove
                </Button>
              </div>
            </div>
          ))}
          <Button type="button" variant="secondary" size="sm" onClick={() => set("faqs", [...form.faqs, { question: "", answer: "" }])}>
            + Add FAQ
          </Button>
        </div>
      </Card>

      <Card title="Media">
        <div className="space-y-5">
          <MediaUploader label="Featured image" value={form.featuredImage ? [form.featuredImage] : []} onChange={(v) => set("featuredImage", v[0] ?? null)} folder="baig-tours/packages" hint="Main card/banner image. Recommended 1200x800, max 5 MB." />
          <MediaUploader label="Image gallery" multiple value={form.gallery} onChange={(v) => set("gallery", v)} folder="baig-tours/packages" />
          <MediaUploader label="Videos" kind="video" multiple value={form.videos} onChange={(v) => set("videos", v)} folder="baig-tours/packages/videos" hint="MP4 / WEBM, max 100 MB each." />
        </div>
      </Card>

      <Card title="SEO information">
        <SeoFieldset value={form.seo} onChange={(v) => set("seo", v)} />
      </Card>

      <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <Button type="button" variant="ghost" onClick={() => router.push("/admin/packages")} disabled={saving}>
          Cancel
        </Button>
        <Button type="button" variant="secondary" loading={saving} onClick={(e) => submit(e as unknown as FormEvent, "draft")}>
          Save as draft
        </Button>
        <Button type="button" loading={saving} onClick={(e) => submit(e as unknown as FormEvent, "published")}>
          {id ? "Save & publish" : "Publish package"}
        </Button>
      </div>
    </form>
  );
}
