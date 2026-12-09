export const instant = false;

import { Suspense } from "react";
import { OAuthConsentClient } from "./client";

export default function OAuthConsentPage() {
  return (
    <Suspense fallback={null}>
      <OAuthConsentClient />
    </Suspense>
  );
}
