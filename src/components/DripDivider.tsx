export default function DripDivider({
  toColor = "var(--bg-surface)",
  flip = false,
}: {
  fromColor?: string;
  toColor?: string;
  flip?: boolean;
}) {
  return (
    <div style={{ transform: flip ? "scaleY(-1)" : "none", lineHeight: 0, display: "block" }}>
      <svg
        viewBox="0 0 1440 80"
        xmlns="http://www.w3.org/2000/svg"
        style={{ display: "block", width: "100%", height: "80px" }}
        preserveAspectRatio="none"
      >
        <path
          d="M0,0 L1440,0 L1440,40 Q1380,80 1320,32 Q1260,0 1200,52 Q1140,80 1080,28 Q1020,0 960,58 Q900,80 840,22 Q780,0 720,62 Q660,80 600,18 Q540,0 480,68 Q420,80 360,28 Q300,0 240,55 Q180,80 120,22 Q60,0 0,50 Z"
          fill={toColor}
        />
      </svg>
    </div>
  );
}
