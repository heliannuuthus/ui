export type MorphShape =
  'circle' | 'diamond' | 'hexagon' | 'shield' | 'squircle';

export interface ContourPoint {
  theta: number;
  x: number;
  y: number;
}

export const POINT_COUNT = 96;
export const BASE_CYCLE_SPEED = 2.1;

const CENTER = 128;
const LIQUID_BASE_RADIUS = 64;

type Point2D = readonly [number, number];

const cubic = (
  p0: number,
  p1: number,
  p2: number,
  p3: number,
  t: number
): number => {
  const m = 1 - t;
  return (
    m * m * m * p0 + 3 * m * m * t * p1 + 3 * m * t * t * p2 + t * t * t * p3
  );
};

const quad = (p0: number, p1: number, p2: number, t: number): number => {
  const m = 1 - t;
  return m * m * p0 + 2 * m * t * p1 + t * t * p2;
};

/**
 * Resample any closed clockwise polyline into 96 equal-arc-length points
 * anchored at 12 o'clock so liquid-to-solid morphing stays torsion-free.
 */
export const sampleClosedContour = (
  dense: readonly Point2D[]
): ContourPoint[] => {
  const count = dense.length;
  if (count === 0) return [];

  const cumulative: number[] = [0];
  for (let i = 1; i <= count; i++) {
    const prev = dense[i - 1] ?? [CENTER, CENTER];
    const next = dense[i % count] ?? prev;
    cumulative.push(
      (cumulative[i - 1] ?? 0) +
        Math.hypot(next[0] - prev[0], next[1] - prev[1])
    );
  }

  const totalLength = cumulative[cumulative.length - 1] || 1;
  const sampled: ContourPoint[] = [];

  for (let k = 0; k < POINT_COUNT; k++) {
    const target = (k / POINT_COUNT) * totalLength;
    let index = 0;
    while (index < count - 1 && (cumulative[index + 1] ?? 0) < target) {
      index++;
    }
    const segStart = cumulative[index] ?? 0;
    const segEnd = cumulative[index + 1] ?? segStart;
    const segLength = segEnd - segStart || 1;
    const fraction = (target - segStart) / segLength;
    const a = dense[index] ?? [CENTER, CENTER];
    const b = dense[(index + 1) % count] ?? a;

    sampled.push({
      x: a[0] + (b[0] - a[0]) * fraction,
      y: a[1] + (b[1] - a[1]) * fraction,
      theta: -Math.PI / 2 + (k / POINT_COUNT) * Math.PI * 2,
    });
  }

  return sampled;
};

const buildRoundedPolygon = (
  vertices: readonly Point2D[],
  cornerRadius: number,
  edgeSteps = 28,
  cornerSteps = 16
): ContourPoint[] => {
  const n = vertices.length;
  const corners = vertices.map((vertex, i) => {
    const prev = vertices[(i - 1 + n) % n] ?? vertex;
    const next = vertices[(i + 1) % n] ?? vertex;
    const dPrev = Math.hypot(prev[0] - vertex[0], prev[1] - vertex[1]) || 1;
    const dNext = Math.hypot(next[0] - vertex[0], next[1] - vertex[1]) || 1;
    const radius = Math.min(cornerRadius, dPrev * 0.4, dNext * 0.4);

    return {
      inPt: [
        vertex[0] + ((prev[0] - vertex[0]) / dPrev) * radius,
        vertex[1] + ((prev[1] - vertex[1]) / dPrev) * radius,
      ] as Point2D,
      outPt: [
        vertex[0] + ((next[0] - vertex[0]) / dNext) * radius,
        vertex[1] + ((next[1] - vertex[1]) / dNext) * radius,
      ] as Point2D,
      vertex,
    };
  });

  const dense: Point2D[] = [];
  const addLine = (a: Point2D, b: Point2D, steps: number) => {
    for (let i = 0; i < steps; i++) {
      const t = i / steps;
      dense.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  };
  const addQuadRange = (
    p0: Point2D,
    p1: Point2D,
    p2: Point2D,
    tStart: number,
    tEnd: number,
    steps: number
  ) => {
    for (let i = 0; i < steps; i++) {
      const t = tStart + (tEnd - tStart) * (i / steps);
      dense.push([quad(p0[0], p1[0], p2[0], t), quad(p0[1], p1[1], p2[1], t)]);
    }
  };

  const first = corners[0];
  if (!first) return [];
  const halfCorner = Math.max(4, Math.floor(cornerSteps / 2));
  addQuadRange(first.inPt, first.vertex, first.outPt, 0.5, 1, halfCorner);

  for (let i = 0; i < n; i++) {
    const curr = corners[i];
    const next = corners[(i + 1) % n];
    if (!curr || !next) continue;
    addLine(curr.outPt, next.inPt, edgeSteps);
    if (i < n - 1) {
      addQuadRange(next.inPt, next.vertex, next.outPt, 0, 1, cornerSteps);
    } else {
      addQuadRange(first.inPt, first.vertex, first.outPt, 0, 0.5, halfCorner);
    }
  }

  return sampleClosedContour(dense);
};

const buildShield = (): ContourPoint[] => {
  const dense: Point2D[] = [];
  const line = (x0: number, y0: number, x1: number, y1: number, n: number) => {
    for (let i = 0; i < n; i++) {
      const t = i / n;
      dense.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]);
    }
  };
  const curve = (
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    x3: number,
    y3: number,
    n: number
  ) => {
    for (let i = 0; i < n; i++) {
      const t = i / n;
      dense.push([cubic(x0, x1, x2, x3, t), cubic(y0, y1, y2, y3, t)]);
    }
  };

  line(128, 32, 198, 57, 40);
  line(198, 57, 198, 112, 36);
  curve(198, 112, 198, 160, 170, 199, 128, 224, 60);
  curve(128, 224, 86, 199, 58, 160, 58, 112, 60);
  line(58, 112, 58, 57, 36);
  line(58, 57, 128, 32, 40);
  return sampleClosedContour(dense);
};

const buildHexagon = (): ContourPoint[] => {
  const r = 92;
  const vertices: Point2D[] = Array.from({ length: 6 }, (_, i) => {
    const angle = -Math.PI / 2 + (i * Math.PI) / 3;
    return [CENTER + Math.cos(angle) * r, CENTER + Math.sin(angle) * r];
  });
  return buildRoundedPolygon(vertices, 14);
};

const buildDiamond = (): ContourPoint[] =>
  buildRoundedPolygon(
    [
      [CENTER, CENTER - 102],
      [CENTER + 100, CENTER],
      [CENTER, CENTER + 102],
      [CENTER - 100, CENTER],
    ],
    22,
    34,
    22
  );

const buildCircle = (): ContourPoint[] =>
  sampleClosedContour(
    Array.from({ length: 256 }, (_, i) => {
      const angle = -Math.PI / 2 + (i / 256) * Math.PI * 2;
      return [CENTER + Math.cos(angle) * 82, CENTER + Math.sin(angle) * 82];
    })
  );

const buildSquircle = (): ContourPoint[] =>
  sampleClosedContour(
    Array.from({ length: 256 }, (_, i) => {
      const phi = -Math.PI / 2 + (i / 256) * Math.PI * 2;
      const c = Math.cos(phi);
      const s = Math.sin(phi);
      return [
        CENTER + 76 * Math.sign(c) * Math.sqrt(Math.abs(c)),
        CENTER + 76 * Math.sign(s) * Math.sqrt(Math.abs(s)),
      ];
    })
  );

export const SHAPE_CONTOURS: Record<MorphShape, ContourPoint[]> = {
  circle: buildCircle(),
  diamond: buildDiamond(),
  hexagon: buildHexagon(),
  shield: buildShield(),
  squircle: buildSquircle(),
};

const pointsToSmoothPath = (points: readonly Point2D[]): string => {
  const length = points.length;
  if (length === 0) return '';

  const midpoint = (index: number): Point2D => {
    const a = points[index % length] ?? [CENTER, CENTER];
    const b = points[(index + 1) % length] ?? a;
    return [(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5];
  };

  const start = midpoint(length - 1);
  let path = `M ${start[0].toFixed(2)} ${start[1].toFixed(2)}`;
  for (let i = 0; i < length; i++) {
    const point = points[i] ?? start;
    const mid = midpoint(i);
    path += ` Q ${point[0].toFixed(2)} ${point[1].toFixed(2)} ${mid[0].toFixed(2)} ${mid[1].toFixed(2)}`;
  }
  return `${path} Z`;
};

/**
 * Compute the closed SVG path and liquefaction factor (`0` crystallized to `1`
 * liquid) at phase `t`. Drive a primary strand (`phaseOffset = 0, scale = 1`)
 * and an echo strand (`phaseOffset = 0.38, scale = 1.07`) in the same rAF loop.
 */
export const computeLiquidMorph = (
  shape: MorphShape,
  t: number,
  phaseOffset = 0,
  radiusScale = 1
): { d: string; melt: number } => {
  const basePoints = SHAPE_CONTOURS[shape];
  const wave = 0.5 - 0.5 * Math.cos(t - phaseOffset);
  const melt = Math.pow(wave, 1.05);
  const baseRadius = LIQUID_BASE_RADIUS * radiusScale;

  const points: Point2D[] = [];
  for (let i = 0; i < basePoints.length; i++) {
    const sample = basePoints[i];
    if (!sample) continue;
    const th = sample.theta;
    const cap =
      Math.sin(2 * th + t - phaseOffset) * 8.5 +
      Math.cos(3 * th - t * 1.5 + phaseOffset * 0.7) * 5.2 +
      Math.sin(4 * th + t * 2) * 2.4;

    const r = baseRadius + cap;
    const lx = CENTER + Math.cos(th) * r;
    const ly = CENTER + Math.sin(th) * r;
    const sx = CENTER + (sample.x - CENTER) * radiusScale;
    const sy = CENTER + (sample.y - CENTER) * radiusScale;

    points.push([sx + (lx - sx) * melt, sy + (ly - sy) * melt]);
  }

  return { d: pointsToSmoothPath(points), melt };
};

export const INITIAL_MORPH_PATHS: Record<
  MorphShape,
  { echo: string; primary: string }
> = {
  circle: {
    echo: computeLiquidMorph('circle', 0, 0.38, 1.07).d,
    primary: computeLiquidMorph('circle', 0, 0, 1).d,
  },
  diamond: {
    echo: computeLiquidMorph('diamond', 0, 0.38, 1.07).d,
    primary: computeLiquidMorph('diamond', 0, 0, 1).d,
  },
  hexagon: {
    echo: computeLiquidMorph('hexagon', 0, 0.38, 1.07).d,
    primary: computeLiquidMorph('hexagon', 0, 0, 1).d,
  },
  shield: {
    echo: computeLiquidMorph('shield', 0, 0.38, 1.07).d,
    primary: computeLiquidMorph('shield', 0, 0, 1).d,
  },
  squircle: {
    echo: computeLiquidMorph('squircle', 0, 0.38, 1.07).d,
    primary: computeLiquidMorph('squircle', 0, 0, 1).d,
  },
};
