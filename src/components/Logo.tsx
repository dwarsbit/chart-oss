/** The app's mark: three bars on a page. */
export function Logo() {
  return (
    <svg className="logo" viewBox="100 100 824 824" aria-hidden>
      <rect className="logo-tile" x="100" y="100" width="824" height="824" rx="185.4" />
      <rect
        className="logo-page"
        x="256.56"
        y="256.56"
        width="510.88"
        height="510.88"
        rx="85.828"
      />
      <path d="M414 641V530M512 641V383M610 641V459" />
    </svg>
  );
}
