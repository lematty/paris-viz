/** The site mark: three stops on one line. */
export default function BrandMark({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <path
        d="M6 23 Q 16 16 27 7"
        stroke="#5a5a5a"
        strokeWidth="1.6"
        fill="none"
      />
      <circle cx="9" cy="20" r="2.6" fill="#FFBE00" />
      <circle cx="17" cy="14" r="2.6" fill="#9fd8ff" />
      <circle cx="25" cy="9" r="2.6" fill="#e55c30" />
    </svg>
  );
}
