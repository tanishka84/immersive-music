import { Suspense } from "react";
import ExperienceClient from "./ExperienceClient";

export default function ExperiencePage() {
  return (
    <Suspense fallback={null}>
      <ExperienceClient />
    </Suspense>
  );
}