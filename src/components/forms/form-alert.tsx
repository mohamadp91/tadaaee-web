/** Always in the DOM so screen readers announce text that appears later (contract 14.3). */
export function FormAlert({ message }: { readonly message: string | undefined }) {
  return (
    <div role="alert">
      {message === undefined ? null : <p className="font-bold text-brick-text">{message}</p>}
    </div>
  )
}
