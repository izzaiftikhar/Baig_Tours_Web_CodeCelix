"use client";

import { ReactNode, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import type { MediaAsset, SeoFields } from "@/lib/types";
import { uploadService } from "@/lib/services/uploads";
import { Button, Spinner } from "./ui";
import { useToast } from "./toast";

/* ---------- Field wrapper ---------- */
export function Field({ label, error, hint, required, children, className }: { label: string; error?: string; hint?: string; required?: boolean; children: ReactNode; className?: string }) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1 block text-sm font-medium text-slate-700">
        {label} {required && <span className="text-red-500">*</span>}
      </span>
      {children}
      {hint && !error && <span className="mt-1 block text-xs text-slate-400">{hint}</span>}
      {error && (
        <span role="alert" className="mt-1 block text-xs text-red-600">
          {error}
        </span>
      )}
    </label>
  );
}

export function TextInput({ error, className, ...rest }: React.InputHTMLAttributes<HTMLInputElement> & { error?: string }) {
  return <input {...rest} className={cn("input", error && "input-error", className)} />;
}

export function TextArea({ error, className, ...rest }: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { error?: string }) {
  return <textarea {...rest} className={cn("input min-h-[96px]", error && "input-error", className)} />;
}

export function SelectInput({ error, className, children, ...rest }: React.SelectHTMLAttributes<HTMLSelectElement> & { error?: string }) {
  return (
    <select {...rest} className={cn("input", error && "input-error", className)}>
      {children}
    </select>
  );
}

export function SearchBox({ value, onChange, placeholder = "Search..." }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div className="relative w-full sm:w-72">
      <svg className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z" />
      </svg>
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="input pl-9" aria-label={placeholder} />
    </div>
  );
}

/* ---------- Repeatable string list (highlights, included, excluded, tags) ---------- */
export function StringListEditor({ label, items, onChange, placeholder }: { label: string; items: string[]; onChange: (v: string[]) => void; placeholder?: string }) {
  return (
    <div>
      <span className="mb-1 block text-sm font-medium text-slate-700">{label}</span>
      <div className="space-y-2">
        {items.map((it, i) => (
          <div key={i} className="flex gap-2">
            <input className="input" value={it} placeholder={placeholder} onChange={(e) => onChange(items.map((x, j) => (j === i ? e.target.value : x)))} aria-label={`${label} ${i + 1}`} />
            <Button type="button" variant="ghost" size="sm" onClick={() => onChange(items.filter((_, j) => j !== i))} aria-label={`Remove ${label} ${i + 1}`}>
              Remove
            </Button>
          </div>
        ))}
        <Button type="button" variant="secondary" size="sm" onClick={() => onChange([...items, ""])}>
          + Add
        </Button>
      </div>
    </div>
  );
}

/* ---------- Image / video uploader (Cloudinary via POST /uploads) ---------- */
export function MediaUploader({
  label,
  kind = "image",
  multiple,
  value,
  onChange,
  folder,
  hint,
}: {
  label: string;
  kind?: "image" | "video";
  multiple?: boolean;
  value: MediaAsset[];
  onChange: (v: MediaAsset[]) => void;
  folder?: string;
  hint?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const { toast } = useToast();

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setBusy(true);
    const added: MediaAsset[] = [];
    for (const file of Array.from(files)) {
      try {
        added.push(await uploadService.upload(file, kind, folder));
      } catch (e) {
        toast(`${file.name}: ${e instanceof Error ? e.message : "upload failed"}`, "error");
      }
    }
    if (added.length) onChange(multiple ? [...value, ...added] : added.slice(0, 1));
    setBusy(false);
    if (inputRef.current) inputRef.current.value = "";
  }

  function remove(i: number) {
    // Only detaches the file from the form. Orphaned Cloudinary assets are cleaned up by the backend
    // (deleting here could break an already-published package if the admin cancels the form).
    onChange(value.filter((_, j) => j !== i));
  }

  return (
    <div>
      <span className="mb-1 block text-sm font-medium text-slate-700">{label}</span>
      <div className="flex flex-wrap gap-3">
        {value.map((m, i) => (
          <div key={m.url + i} className="group relative h-24 w-32 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
            {kind === "image" ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={m.url} alt="" className="h-full w-full object-cover" />
            ) : (
              <video src={m.url} className="h-full w-full object-cover" muted />
            )}
            <button type="button" onClick={() => remove(i)} aria-label="Remove file" className="absolute right-1 top-1 rounded-full bg-slate-900/70 p-1 text-white opacity-0 transition group-hover:opacity-100 focus:opacity-100">
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ))}
        {(multiple || value.length === 0) && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            className="flex h-24 w-32 flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-slate-300 text-xs text-slate-500 transition hover:border-brand-500 hover:text-brand-600 disabled:opacity-60"
          >
            {busy ? <Spinner className="h-5 w-5" /> : <span className="text-xl leading-none">+</span>}
            {busy ? "Uploading..." : `Upload ${kind}`}
          </button>
        )}
      </div>
      {hint && <span className="mt-1 block text-xs text-slate-400">{hint}</span>}
      <input ref={inputRef} type="file" hidden multiple={multiple} accept={kind === "image" ? "image/*" : "video/mp4,video/webm,video/quicktime"} onChange={(e) => handleFiles(e.target.files)} />
    </div>
  );
}

/* ---------- SEO block (reused by packages, blogs, settings) ---------- */
export function SeoFieldset({ value, onChange }: { value: SeoFields; onChange: (v: SeoFields) => void }) {
  const set = (k: keyof SeoFields, v: string) => onChange({ ...value, [k]: v });
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Meta title" hint={`${value.metaTitle.length}/60 characters recommended`} className="sm:col-span-2">
        <TextInput value={value.metaTitle} onChange={(e) => set("metaTitle", e.target.value)} maxLength={120} />
      </Field>
      <Field label="Meta description" hint={`${value.metaDescription.length}/160 characters recommended`} className="sm:col-span-2">
        <TextArea value={value.metaDescription} onChange={(e) => set("metaDescription", e.target.value)} maxLength={300} />
      </Field>
      <Field label="Keywords" hint="Comma separated">
        <TextInput value={value.keywords} onChange={(e) => set("keywords", e.target.value)} />
      </Field>
      <Field label="Canonical URL">
        <TextInput type="url" value={value.canonicalUrl ?? ""} onChange={(e) => set("canonicalUrl", e.target.value)} placeholder="https://" />
      </Field>
    </div>
  );
}
