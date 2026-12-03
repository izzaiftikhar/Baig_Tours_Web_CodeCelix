"use client";

import { useRef, useState } from "react";
import { Field, SelectInput, TextInput } from "@/components/forms";
import { Button, Card, ConfirmDialog, EmptyState, ErrorState, Modal, PageHeader, PageLoader } from "@/components/ui";
import { useToast } from "@/components/toast";
import { useAsync } from "@/lib/hooks";
import { galleryService } from "@/lib/services/gallery";
import { uploadService } from "@/lib/services/uploads";
import type { GalleryItem } from "@/lib/types";
import { cn, errorMessage } from "@/lib/utils";

export default function GalleryPage() {
  const { toast } = useToast();
  const [category, setCategory] = useState("all");
  const [type, setType] = useState("all");
  const cats = useAsync(() => galleryService.categories(), []);
  const { data, error, loading, reload } = useAsync(() => galleryService.list({ category, type }), [category, type]);

  const [uploadCat, setUploadCat] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const [toDelete, setToDelete] = useState<GalleryItem | null>(null);
  const [busy, setBusy] = useState(false);
  const [catModal, setCatModal] = useState(false);
  const [newCat, setNewCat] = useState("");
  const [extraCats, setExtraCats] = useState<string[]>([]);

  const allCats = [...new Set([...(cats.data ?? []), ...extraCats])];
  const targetCat = uploadCat || allCats[0] || "";

  async function onFiles(files: FileList | null) {
    if (!files || !files.length) return;
    if (!targetCat) {
      toast("Create a category first.", "error");
      return;
    }
    setUploading(true);
    let ok = 0;
    for (const file of Array.from(files)) {
      const kind = file.type.startsWith("video/") ? "video" : "image";
      try {
        const asset = await uploadService.upload(file, kind, "baig-tours/gallery");
        await galleryService.create({ title: file.name.replace(/\.[^.]+$/, ""), category: targetCat, type: kind, url: asset.url, publicId: asset.publicId });
        ok++;
      } catch (e) {
        toast(`${file.name}: ${errorMessage(e)}`, "error");
      }
    }
    if (ok) toast(`${ok} file${ok > 1 ? "s" : ""} uploaded.`);
    setUploading(false);
    if (fileRef.current) fileRef.current.value = "";
    reload();
  }

  async function confirmDelete() {
    if (!toDelete) return;
    setBusy(true);
    try {
      await galleryService.remove(toDelete.id);
      await uploadService.remove(toDelete.publicId, toDelete.type).catch(() => {});
      toast("Media deleted.");
      setToDelete(null);
      reload();
    } catch (e) {
      toast(errorMessage(e), "error");
    } finally {
      setBusy(false);
    }
  }

  async function addCategory() {
    const name = newCat.trim();
    if (!name) return;
    try {
      await galleryService.createCategory(name);
      setExtraCats((c) => [...c, name]);
      setUploadCat(name);
      setNewCat("");
      setCatModal(false);
      toast("Category created.");
      cats.reload();
    } catch (e) {
      toast(errorMessage(e), "error");
    }
  }

  return (
    <>
      <PageHeader
        title="Gallery"
        description="Upload and organise images and videos shown on the website."
        actions={<Button variant="secondary" onClick={() => setCatModal(true)}>+ New category</Button>}
      />

      <Card title="Upload media" className="mb-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <Field label="Upload into category" className="sm:w-64">
            <SelectInput value={targetCat} onChange={(e) => setUploadCat(e.target.value)}>
              {allCats.map((c) => <option key={c}>{c}</option>)}
            </SelectInput>
          </Field>
          <Button onClick={() => fileRef.current?.click()} loading={uploading}>{uploading ? "Uploading..." : "Choose images / videos"}</Button>
          <input ref={fileRef} type="file" hidden multiple accept="image/*,video/mp4,video/webm,video/quicktime" onChange={(e) => onFiles(e.target.files)} />
        </div>
        <p className="mt-2 text-xs text-slate-400">Images up to 5 MB, videos up to 100 MB.</p>
      </Card>

      <div className="mb-4 flex flex-wrap gap-2">
        {["all", ...allCats].map((c) => (
          <button key={c} onClick={() => setCategory(c)} className={cn("rounded-full px-3.5 py-1.5 text-sm font-medium transition", category === c ? "bg-brand-600 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50")}>
            {c === "all" ? "All" : c}
          </button>
        ))}
        <SelectInput className="ml-auto w-36" value={type} onChange={(e) => setType(e.target.value)} aria-label="Media type">
          <option value="all">Images &amp; videos</option>
          <option value="image">Images</option>
          <option value="video">Videos</option>
        </SelectInput>
      </div>

      {loading && !data ? (
        <PageLoader />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : data && data.length === 0 ? (
        <Card><EmptyState title="No media yet" description="Upload your first image or video above." /></Card>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {data?.map((g) => (
            <figure key={g.id} className="card group relative overflow-hidden">
              {g.type === "image" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={g.url} alt={g.title} className="aspect-[4/3] w-full object-cover" loading="lazy" />
              ) : (
                <video src={g.url} className="aspect-[4/3] w-full object-cover" controls preload="metadata" />
              )}
              <figcaption className="flex items-center justify-between gap-2 p-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-800">{g.title}</p>
                  <p className="truncate text-xs text-slate-400">{g.category}</p>
                </div>
                <Button variant="ghost" size="sm" className="text-red-600 hover:bg-red-50" onClick={() => setToDelete(g)}>Delete</Button>
              </figcaption>
            </figure>
          ))}
        </div>
      )}

      <ConfirmDialog open={!!toDelete} title="Delete media?" message="This file will be removed from the gallery and the website." loading={busy} onConfirm={confirmDelete} onCancel={() => setToDelete(null)} />

      <Modal open={catModal} onClose={() => setCatModal(false)} title="New gallery category" footer={<><Button variant="secondary" onClick={() => setCatModal(false)}>Cancel</Button><Button onClick={addCategory}>Create</Button></>}>
        <Field label="Category name">
          <TextInput value={newCat} onChange={(e) => setNewCat(e.target.value)} placeholder="e.g. Corporate Events" autoFocus />
        </Field>
      </Modal>
    </>
  );
}
