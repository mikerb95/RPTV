"use client";

import { Printer } from "lucide-react";
import { buttonClass } from "@/components/ui/Button";

export function PrintButton({ label }: { label: string }) {
  return (
    <button type="button" onClick={() => window.print()} className={`${buttonClass("secundario")} print:hidden`}>
      <Printer aria-hidden className="size-4" />
      {label}
    </button>
  );
}
