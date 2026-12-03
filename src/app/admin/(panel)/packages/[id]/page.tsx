"use client";

import { useParams } from "next/navigation";
import { PackageForm } from "@/components/package-form";
import { ErrorState, PageHeader, PageLoader } from "@/components/ui";
import { useAsync } from "@/lib/hooks";
import { packageService } from "@/lib/services/packages";
import type { PackageInput } from "@/lib/types";

export default function EditPackagePage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const { data, error, loading, reload } = useAsync(() => packageService.get(id), [id]);

  if (loading) return <PageLoader />;
  if (error || !data) return <ErrorState message={error ?? "Package not found."} onRetry={reload} />;

  // strip server-only fields before putting the data in the form
  const { id: _id, createdAt: _c, updatedAt: _u, ...initial } = data;
  const input: PackageInput = {
    ...initial,
    highlights: initial.highlights.length ? initial.highlights : [""],
    included: initial.included.length ? initial.included : [""],
    excluded: initial.excluded.length ? initial.excluded : [""],
    itinerary: initial.itinerary.length ? initial.itinerary : [{ day: 1, title: "", description: "" }],
  };

  return (
    <>
      <PageHeader title="Edit package" description={data.title} />
      <PackageForm initial={input} id={id} />
    </>
  );
}
