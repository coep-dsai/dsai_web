// Each cover uses the same 360 × 150 drawing area and inherits the link colour.
const layers = [
  [25, 50, 75, 100, 125],
  [40, 75, 110],
  [63, 87],
  [40, 75, 110],
  [25, 50, 75, 100, 125],
];

function Autoencoder() {
  return layers.map((nodes, i) => (
    <g key={i} transform={`translate(${44 + i * 68}, 0)`}>
      {nodes.map((y) => (
        <g key={y}>
          {layers[i + 1]?.map((next) => (
            <line key={next} x1="0" y1={y} x2="68" y2={next} stroke="currentColor" opacity="0.45" />
          ))}
          <circle cy={y} r="6" />
        </g>
      ))}
    </g>
  ));
}

const covers = {
  autoencoder: <Autoencoder />,
  forecast: (
    <>
      <path d="M218 66 239 35 257 40 278 15 301 30 332 7V86L301 109 278 80 257 88 239 65Z" opacity=".16" />
      <g stroke="currentColor" strokeWidth="3" fill="none">
        <path d="M28 118 51 86 71 102 92 59 114 89 133 79 155 103 178 47 196 74 218 66" />
        <path d="M218 66 239 50 257 64 278 47 301 69 332 45" strokeDasharray="6 5" />
        <path d="M218 18V132" strokeWidth="1" opacity=".5" />
      </g>
      <circle cx="218" cy="66" r="6" />
    </>
  ),
  pixels: (
    <>
      {Array.from({ length: 25 * 10 }, (_, i) => (
        <rect
          key={i}
          x={31 + (i % 25) * 12}
          y={16 + Math.floor(i / 25) * 12}
          width="10"
          height="10"
          opacity={0.12 + 0.88 * Math.abs(Math.sin(i * i * 13))}
        />
      ))}
      <rect
        x="143"
        y="38"
        width="74"
        height="74"
        className="fill-tint group-hover:fill-ink group-focus-visible:fill-ink"
      />
      <path d="M163 58H197L173 97" stroke="currentColor" strokeWidth="9" fill="none" />
    </>
  ),
  detection: (
    <>
      <circle cx="100" cy="83" r="42" />
      <path d="M222 25 282 106H162Z" />
      <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 3">
        <rect x="51" y="34" width="98" height="98" />
        <rect x="155" y="18" width="134" height="95" />
      </g>
    </>
  ),
  regression: (
    <>
      <path d="M32 128 328 22" stroke="currentColor" strokeWidth="2" />
      {Array.from({ length: 55 }, (_, i) => (
        <circle key={i} cx={45 + i * 5} cy={120 - i * 1.7 + Math.sin(i * 19.8) * 19 + Math.cos(i * 3.8) * 9} r="3.5" />
      ))}
    </>
  ),
  python: (
    <text x="180" y="100" textAnchor="middle" className="font-mono text-[82px]">
      &gt;&gt;&gt;_
    </text>
  ),
};

export function BlogCover({ name }) {
  return (
    <svg
      className="w-full bg-tint text-ink group-hover:bg-ink group-hover:text-white group-focus-visible:bg-ink group-focus-visible:text-white"
      viewBox="0 0 360 150"
      fill="currentColor"
      aria-hidden="true"
    >
      {covers[name] ?? covers.autoencoder}
    </svg>
  );
}
