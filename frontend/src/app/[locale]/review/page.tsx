import type { Metadata } from "next";
import { Suspense } from "react";
import ReviewWorkspace from "./ReviewWorkspace";

export const metadata: Metadata = { title: "Transcript review | AzLingo" };

export default function ReviewPage() {
  return (
    <Suspense fallback={<div className="review-content"><div className="review-card review-loading">Loading review workspace…</div></div>}>
      <ReviewWorkspace />
    </Suspense>
  );
}
