export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-4 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-6">
      <h1 className="text-3xl font-bold text-[var(--color-text-ink)]">
        Privacy & Data Minimization (DPDP 2023)
      </h1>
      <ul className="list-disc space-y-2 pl-5">
        <li>Discovery and eligibility checks work without creating an account.</li>
        <li>We never collect Aadhaar numbers, bank account numbers, passwords, or government portal OTPs.</li>
        <li>Guest wizard answers stay on your device unless you sign in and grant sync consent.</li>
        <li>Signed-in users can view, export (JSON), or erase all account data from /me at any time.</li>
      </ul>
    </article>
  );
}
