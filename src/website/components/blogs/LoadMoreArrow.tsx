// Thin down arrow (Figma: 8x12) with a continuous bounce.
export default function LoadMoreArrow() {
  return (
    <svg
      width="8"
      height="12"
      viewBox="0 0 8 12"
      fill="none"
      aria-hidden="true"
      className="block shrink-0 animate-bounce"
    >
      <path d="M4 0v11M0.5 7.5 4 11l3.5-3.5" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}
