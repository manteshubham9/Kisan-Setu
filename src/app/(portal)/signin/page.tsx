import { AuthOtpPanel } from "@/components/account/AuthOtpPanel";

interface SignInPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function getSafeNextPath(raw: string | string[] | undefined): string {
  const val = (typeof raw === "string" ? raw : Array.isArray(raw) ? raw[0] : "") ?? "";
  if (val.startsWith("/") && !val.startsWith("//") && !val.startsWith("/signin")) {
    return val;
  }
  return "/me";
}

export default async function SignInPage({ searchParams }: SignInPageProps) {
  const raw = await searchParams;
  const nextPath = getSafeNextPath(raw.next);

  return (
    <div className="mx-auto max-w-xl space-y-6 py-4">
      <AuthOtpPanel redirectTo={nextPath} />
    </div>
  );
}
