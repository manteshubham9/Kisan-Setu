"use client";

import dynamic from "next/dynamic";
import { LoadingState } from "@/components/ui/RouteStates";

const EligibilityResultsView = dynamic(
  () => import("@/components/eligibility/EligibilityResultsView"),
  {
    ssr: false,
    loading: () => <LoadingState />,
  },
);

export default function CheckResultsPage() {
  return <EligibilityResultsView />;
}
