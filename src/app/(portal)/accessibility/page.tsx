export default function AccessibilityPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-4 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-white)] p-6">
      <h1 className="text-3xl font-bold text-[var(--color-text-ink)]">
        Accessibility Commitment
      </h1>
      <ul className="list-disc space-y-2 pl-5">
        <li>Designed for WCAG 2.2 AA contrast and an outdoor high-contrast sunlight theme.</li>
        <li>Minimum 48px touch targets and 16px+ scalable body typography (safe at 200% zoom).</li>
        <li>No information conveyed by color alone; every trust badge pairs icon + text label.</li>
        <li>Full keyboard navigation and prefers-reduced-motion support.</li>
      </ul>
    </article>
  );
}
