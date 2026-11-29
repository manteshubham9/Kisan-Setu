import { AuthGuard } from "@/components/account/AuthGuard";
import { ApplicationDetailView } from "@/components/account/ApplicationDetailView";

export default async function ApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <AuthGuard>
      <ApplicationDetailView applicationId={id} />
    </AuthGuard>
  );
}
