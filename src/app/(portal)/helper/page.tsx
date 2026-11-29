import { AuthGuard } from "@/components/account/AuthGuard";
import { HelperModeView } from "@/components/helper/HelperModeView";

export default function HelperPage() {
  return (
    <AuthGuard>
      <HelperModeView />
    </AuthGuard>
  );
}
