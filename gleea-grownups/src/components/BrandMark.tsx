/**
 * The Gleea painted-heart mark. The brand's core symbol is a painted heart;
 * this is a proposed rendering of it. `highlight` draws the small brush-stroke
 * accent used in hero / onboarding contexts.
 */
export function BrandMark({
  size = 26,
  fill = '#E08A63',
  highlight,
  highlightColor = '#33302A',
  highlightOpacity = 0.5,
}: {
  size?: number;
  fill?: string;
  highlight?: boolean;
  highlightColor?: string;
  highlightOpacity?: number;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <path
        d="M50 86 C18 62 8 44 8 30 C8 16 19 8 30 8 C39 8 46 13 50 22 C54 13 61 8 70 8 C81 8 92 16 92 30 C92 44 82 62 50 86 Z"
        fill={fill}
      />
      {highlight && (
        <path
          d="M40 24 C34 20 26 21 22 28"
          stroke={highlightColor}
          strokeWidth={5}
          strokeLinecap="round"
          opacity={highlightOpacity}
        />
      )}
    </svg>
  );
}
