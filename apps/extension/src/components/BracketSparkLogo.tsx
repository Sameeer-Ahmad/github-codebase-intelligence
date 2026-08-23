function BracketSparkLogo({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M9 5L3.5 12L9 19"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15 5L20.5 12L15 19"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 7.6L13.5 10.5L16.4 12L13.5 13.5L12 16.4L10.5 13.5L7.6 12L10.5 10.5L12 7.6Z"
        fill="var(--color-accent)"
      />
    </svg>
  )
}

export default BracketSparkLogo
