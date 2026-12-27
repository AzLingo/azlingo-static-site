import type { Metadata } from "next";
import { Suspense } from "react";
import ProfileView from "./ProfileView";

export const metadata: Metadata = { title: "Reviewer Profile | AzLingo" };

export default function ReviewProfilePage() {
  return (
    <Suspense fallback={<div className="review-content"><div className="review-card review-loading">Loading profile…</div></div>}>
      <ProfileView />
    </Suspense>
  );
}
