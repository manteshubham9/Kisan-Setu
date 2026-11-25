import { QueryProvider } from "@/components/providers/QueryProvider";
import { MyAccountView } from "@/components/account/MyAccountView";

export default function MePage() {
  return (
    <QueryProvider>
      <MyAccountView />
    </QueryProvider>
  );
}
