export const instant = false;

import { Suspense } from "react";
import { EndpointDetailClient } from "./client";

export default function EndpointDetailPage() {
  return (
    <Suspense fallback={null}>
      <EndpointDetailClient />
    </Suspense>
  );
}
