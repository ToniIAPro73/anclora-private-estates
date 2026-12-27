type PrivateEstatesLogoProps = {
  className?: string
}

// The brand portion of the existing artwork ends before the eXp divider.
// Keep the original artwork intact and use the same crop in both headers.
export function PrivateEstatesLogo({ className = '' }: PrivateEstatesLogoProps) {
  return (
    <span className={`ape-logo-crop ${className}`}>
      <img src="/logos/anclora-private-estates-exp.png" alt="Anclora Private Estates" loading="eager" decoding="async" />
    </span>
  )
}
