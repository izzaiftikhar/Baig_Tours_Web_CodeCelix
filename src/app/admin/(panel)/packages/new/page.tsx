"use client";

import { PackageForm, emptyPackage } from "@/components/package-form";
import { PageHeader } from "@/components/ui";

export default function NewPackagePage() {
  return (
    <>
      <PageHeader title="New package" description="Fill in the tour details, upload images and publish." />
      <PackageForm initial={emptyPackage} />
    </>
  );
}
