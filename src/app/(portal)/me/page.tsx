import { AuthGuard } from "@/components/account/AuthGuard";
import { MyAccountView } from "@/components/account/MyAccountView";
import { QueryProvider } from "@/components/providers/QueryProvider";

export default function MePage() {
  return (
    <AuthGuard>
      <QueryProvider>
        <MyAccountView />
      </QueryProvider>
    </AuthGuard>
  );
}
