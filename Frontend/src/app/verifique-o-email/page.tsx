"use client";

import { Suspense } from "react";
import Loading from "../components/loading";
import VerifiqueContent from "./verifiqueContent";

export default function thankYouPage() {
  return (
    <Suspense fallback={<Loading />}>
      <VerifiqueContent />
    </Suspense>
  );
}
