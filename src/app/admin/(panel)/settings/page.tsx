"use client";

import { FormEvent, useEffect, useState } from "react";
import { Field, MediaUploader, SeoFieldset, TextArea, TextInput } from "@/components/forms";
import { Button, Card, ErrorState, PageHeader, PageLoader } from "@/components/ui";
import { useToast } from "@/components/toast";
import { useAsync } from "@/lib/hooks";
import { settingsService } from "@/lib/services/settings";
import type { SocialLinks, WebsiteSettings } from "@/lib/types";
import { errorMessage, isValidEmail, isValidPhone } from "@/lib/utils";

const SOCIALS: { key: keyof SocialLinks; label: string }[] = [
  { key: "facebook", label: "Facebook" },
  { key: "instagram", label: "Instagram" },
  { key: "tiktok", label: "TikTok" },
  { key: "youtube", label: "YouTube" },
  { key: "twitter", label: "X / Twitter" },
];

export default function SettingsPage() {
  const { toast } = useToast();
  const { data, error, loading, reload } = useAsync(() => settingsService.get(), []);
  const [form, setForm] = useState<WebsiteSettings | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (data) setForm(structuredClone(data));
  }, [data]);

  if (loading && !form) return <PageLoader />;
  if (error || !form) return <ErrorState message={error ?? "Could not load settings."} onRetry={reload} />;

  const set = <K extends keyof WebsiteSettings>(k: K, v: WebsiteSettings[K]) => setForm((f) => (f ? { ...f, [k]: v } : f));

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form) return;
    const errs: Record<string, string> = {};
    if (!form.companyName.trim()) errs.companyName = "Company name is required.";
    if (!isValidEmail(form.email)) errs.email = "Enter a valid email.";
    if (!isValidPhone(form.phone)) errs.phone = "Enter a valid phone number.";
    if (!/^\d{10,15}$/.test(form.whatsappNumber.replace(/\D/g, ""))) errs.whatsappNumber = "Use international format without +, e.g. 923001234567.";
    SOCIALS.forEach(({ key }) => {
      const v = form.social[key].trim();
      if (v && !/^https?:\/\//i.test(v)) errs[`social_${key}`] = "Must start with http:// or https://";
    });
    setErrors(errs);
    if (Object.keys(errs).length) {
      toast("Please fix the highlighted fields.", "error");
      return;
    }
    setSaving(true);
    try {
      await settingsService.update({ ...form, whatsappNumber: form.whatsappNumber.replace(/\D/g, "") });
      toast("Settings saved.");
    } catch (err) {
      toast(errorMessage(err), "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader title="Website settings" description="Company details, contact info, social links and global SEO." />
      <form onSubmit={onSubmit} noValidate className="space-y-6">
        <Card title="Branding">
          <div className="grid gap-5 sm:grid-cols-2">
            <MediaUploader label="Website logo" value={form.logo ? [form.logo] : []} onChange={(v) => set("logo", v[0] ?? null)} folder="baig-tours/branding" hint="PNG/SVG with transparent background." />
            <MediaUploader label="Favicon" value={form.favicon ? [form.favicon] : []} onChange={(v) => set("favicon", v[0] ?? null)} folder="baig-tours/branding" hint="Square, 64x64 or larger." />
          </div>
        </Card>

        <Card title="Company & contact">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Company name" required error={errors.companyName}>
              <TextInput value={form.companyName} error={errors.companyName} onChange={(e) => set("companyName", e.target.value)} />
            </Field>
            <Field label="Email" required error={errors.email}>
              <TextInput type="email" value={form.email} error={errors.email} onChange={(e) => set("email", e.target.value)} />
            </Field>
            <Field label="Phone" required error={errors.phone}>
              <TextInput value={form.phone} error={errors.phone} onChange={(e) => set("phone", e.target.value)} />
            </Field>
            <Field label="WhatsApp number" required error={errors.whatsappNumber} hint="Used for the floating WhatsApp button, e.g. 923001234567">
              <TextInput value={form.whatsappNumber} error={errors.whatsappNumber} onChange={(e) => set("whatsappNumber", e.target.value)} />
            </Field>
            <Field label="Office address" className="sm:col-span-2">
              <TextArea rows={2} value={form.address} onChange={(e) => set("address", e.target.value)} />
            </Field>
            <Field label="Google Maps embed URL / iframe src" className="sm:col-span-2" hint="From Google Maps > Share > Embed a map. Paste the src URL.">
              <TextInput value={form.googleMapsEmbed} onChange={(e) => set("googleMapsEmbed", e.target.value)} placeholder="https://www.google.com/maps/embed?pb=..." />
            </Field>
          </div>
        </Card>

        <Card title="Social media links">
          <div className="grid gap-4 sm:grid-cols-2">
            {SOCIALS.map(({ key, label }) => (
              <Field key={key} label={label} error={errors[`social_${key}`]}>
                <TextInput type="url" placeholder="https://" value={form.social[key]} error={errors[`social_${key}`]} onChange={(e) => set("social", { ...form.social, [key]: e.target.value })} />
              </Field>
            ))}
          </div>
        </Card>

        <Card title="Footer">
          <Field label="Footer content">
            <TextArea rows={3} value={form.footerContent} onChange={(e) => set("footerContent", e.target.value)} />
          </Field>
        </Card>

        <Card title="Global SEO settings">
          <SeoFieldset value={form.seo} onChange={(v) => set("seo", v)} />
        </Card>

        <div className="flex justify-end">
          <Button type="submit" loading={saving}>Save settings</Button>
        </div>
      </form>
    </>
  );
}
