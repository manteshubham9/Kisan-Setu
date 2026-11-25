export default function AboutPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-4 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-6">
      <h1 className="text-3xl font-bold text-[var(--color-text-ink)]">About KisanSetu</h1>
      <p>
        KisanSetu is an independent guided companion helping Indian farmers discover relevant
        schemes, understand requirements in plain language, check preliminary eligibility,
        estimate benefits, prepare documents, apply on official portals, and track their own
        progress.
      </p>
      <p>
        KisanSetu is not a government portal, does not collect applications, and never charges
        fees or commissions to farmers.
      </p>
    </article>
  );
}
