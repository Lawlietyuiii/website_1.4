// Decorative warehouse racking for the login side panel. Drawn with CSS variables so it follows the theme.
const BEAMS = [95, 185, 275];
// [x, beam index it sits on, width, height, flagged as low stock?]
const BOXES = [
  [48, 0, 58, 40], [114, 0, 44, 30], [166, 0, 70, 50],
  [268, 0, 54, 36], [330, 0, 60, 46], [398, 0, 58, 28],
  [48, 1, 50, 46], [106, 1, 54, 30], [168, 1, 68, 52],
  [268, 1, 64, 36], [340, 1, 50, 62, true], [398, 1, 58, 34],
  [48, 2, 70, 46], [126, 2, 50, 30], [184, 2, 52, 52],
  [268, 2, 58, 38], [334, 2, 62, 54], [404, 2, 52, 30],
];

export default function RackArt() {
  return (
    <svg className="rack" viewBox="0 0 500 300" role="presentation" focusable="false">
      {[30, 250, 470].map((x) => <line key={x} className="rack-post" x1={x} x2={x} y1="14" y2="285" />)}
      {BEAMS.map((y) => <line key={y} className="rack-beam" x1="30" x2="470" y1={y} y2={y} />)}
      <line className="rack-floor" x1="6" x2="494" y1="287" y2="287" />
      <text className="rack-label" x="48" y="30">BAY A</text>
      <text className="rack-label" x="268" y="30">BAY B</text>
      {BOXES.map(([x, b, w, h, hot], i) => {
        const y = BEAMS[b] - h;
        return (
          <g key={i}>
            <rect className={hot ? "rack-box hot" : "rack-box"} x={x} y={y} width={w} height={h} />
            <rect className={hot ? "rack-tag hot" : "rack-tag"} x={x + 6} y={y + 8} width={Math.min(w - 12, 22)} height="4" />
          </g>
        );
      })}
    </svg>
  );
}
