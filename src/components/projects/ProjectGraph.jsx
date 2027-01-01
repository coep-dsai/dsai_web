import { useRef } from 'react';
import { useFrame } from '../../hooks/useFrame';
import { sizeCanvas } from '../../lib/canvas';
import { buildGraph, drawGraph, projectAt } from './graph';

export function ProjectGraph({ active, onHover, onSelect }) {
  const canvas = useRef(null);
  const graph = useRef(null);
  if (!graph.current) graph.current = buildGraph();
  const positions = useRef([]);

  useFrame(canvas, ({ dt, clock }) => {
    const surface = sizeCanvas(canvas.current);
    if (surface) positions.current = drawGraph(surface, graph.current, active, clock, dt);
  });

  function hitTest({ nativeEvent: { offsetX, offsetY } }) {
    return projectAt(graph.current.nodes, positions.current, offsetX, offsetY);
  }

  return (
    <canvas
      ref={canvas}
      className="absolute inset-0 size-full"
      onPointerMove={(event) => {
        if (event.pointerType !== 'mouse') return;
        const hit = hitTest(event);
        onHover(hit);
        event.currentTarget.style.cursor = hit === -1 ? 'default' : 'pointer';
      }}
      onPointerLeave={() => onHover(-1)}
      // Hit-test taps directly too. Touch screens have no preceding hover.
      onClick={(event) => {
        const hit = hitTest(event);
        if (hit !== -1) onSelect(hit);
      }}
      role="img"
      aria-label="Graph linking each project to its fields. Use the project list to choose a project."
    />
  );
}
