import { Suspense } from "react";
import { getApiClient } from "@/lib/api";
import { HelpClientView } from "@/components/help/HelpClientView";
import { LoadingState } from "@/components/ui/RouteStates";

export default async function HelpPage() {
  const api = await getApiClient();
  const contacts = await api.getContacts();

  return (
    <Suspense fallback={<LoadingState />}>
      <HelpClientView contacts={contacts} />
    </Suspense>
  );
}
