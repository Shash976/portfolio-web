/**
 * The "opens elsewhere" mark after an outbound link. Inline SVG rather than a
 * Unicode arrow (house rule), drawn in currentColor so it follows the link.
 */
export default function ExternalArrow() {
  return (
    <svg className="ext-arrow" viewBox="0 0 12 12" width="10" height="10" fill="none"
      stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true">
      <path d="M3.5 8.5 8.5 3.5M4.5 3.5h4v4" />
    </svg>
  )
}
