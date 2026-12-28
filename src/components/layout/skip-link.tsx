/** The first focusable element on every page (contract 10). */
export function SkipLink({ label }: { label: string }) {
  return (
    <a
      href="#main-content"
      className="sr-only z-50 rounded-xs bg-teal px-4 py-3 font-bold text-paper focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
    >
      {label}
    </a>
  )
}
