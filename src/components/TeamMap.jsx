import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { TEAM } from '../config/team';
import { rng } from '../lib/math';

// Distribute the roster over an ellipse. The jitter stays inside each
// cell so adjacent links keep distinct tap targets.
function layout(rows) {
  const random = rng(66);
  const widths = Array.from({ length: rows }, (_, row) =>
    Math.sqrt(1 - ((2 * row + 1) / rows - 1) ** 2),
  );
  const total = widths.reduce((sum, width) => sum + width, 0);
  let covered = 0;
  let start = 0;
  const bands = widths.map((width) => {
    covered += width;
    const end = Math.round(TEAM.length * covered / total);
    const band = TEAM.slice(start, end);
    start = end;
    return band;
  });
  const columns = Math.max(...bands.map((band) => band.length));
  const points = bands.flatMap((band, row) =>
    band.map((member, index) => ({
      member,
      x: index + (columns - band.length) / 2 + 0.5 + (random() - 0.5) * 0.3,
      y: row + 0.5 + (random() - 0.5) * 0.3,
    })),
  );
  const edges = [];
  points.forEach((p, i) => {
    for (const q of points.slice(i + 1)) {
      const distance = Math.hypot(p.x - q.x, p.y - q.y);
      if (distance < 2.1) edges.push({ p, q, distance });
    }
  });
  return { columns, rows, points, edges };
}

const wide = layout(7);
const narrow = layout(10);

export function TeamMap({ selected }) {
  const map = useRef(null);
  const [small, setSmall] = useState(false);
  const [active, setActive] = useState(null);
  const { columns, rows, points, edges } = small ? narrow : wide;

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setSmall(entry.contentRect.width < 440));
    observer.observe(map.current);
    return () => observer.disconnect();
  }, []);

  return (
    <nav
      ref={map}
      aria-label="Team map"
      className="relative h-[310px] min-w-0 compact:h-[280px] phone:h-[370px]"
    >
      <svg aria-hidden="true" className="absolute size-full" viewBox={`0 0 ${columns} ${rows}`} preserveAspectRatio="none">
        {edges.map(({ p, q, distance }) => (
          <line
            key={p.member.id + ':' + q.member.id}
            x1={p.x}
            y1={p.y}
            x2={q.x}
            y2={q.y}
            stroke="currentColor"
            vectorEffect="non-scaling-stroke"
            opacity={active === p || active === q ? 0.85 : (2.2 - distance) * 0.19}
          />
        ))}
      </svg>
      {points.map((point) => {
        const { member, x, y } = point;
        return (
          <Link
            key={member.id}
            to={'#member-' + member.id}
            aria-label={member.name}
            aria-current={selected === member.id ? 'location' : undefined}
            className="group absolute grid -translate-1/2 place-items-center rounded-full"
            style={{
              left: (100 * x) / columns + '%',
              top: (100 * y) / rows + '%',
              width: `min(44px, ${70 / columns}%)`,
              height: `min(44px, ${70 / rows}%)`,
            }}
            onPointerEnter={(event) => {
              if (event.pointerType !== 'touch') setActive(point);
            }}
            onPointerLeave={() => setActive(null)}
            onFocus={() => setActive(point)}
            onBlur={() => setActive(null)}
          >
            <span className="size-3 rounded-full bg-ink group-hover:scale-125 group-hover:ring-1 group-hover:ring-offset-4 group-aria-[current]:ring-2 group-aria-[current]:ring-offset-4 motion-safe:transition-transform" />
          </Link>
        );
      })}
      {active && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-full bg-ink px-3 py-1.5 text-center text-sm font-medium whitespace-nowrap text-white"
          style={{
            left: `clamp(104px, ${(100 * active.x) / columns}%, 100% - 104px)`,
            top: `calc(${(100 * active.y) / rows}% - 18px)`,
          }}
        >
          {active.member.name}
        </span>
      )}
    </nav>
  );
}
