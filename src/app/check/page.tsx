"use client";

import dynamic from "next/dynamic";
import { LoadingState } from "@/components/ui/RouteStates";

const EligibilityWizard = dynamic(
  () => import("@/components/eligibility/EligibilityWizard"),
  {
    ssr: false,
    loading: () => <LoadingState />,
  },
);

export default function CheckPage() {
  return <EligibilityWizard />;
}
