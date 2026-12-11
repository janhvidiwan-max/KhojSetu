export interface ConditionMetrics {
  total: number;
  tp: number;
  fp: number;
  tn: number;
  fn: number;
  falseMatchRate: number;
  falseNonMatchRate: number;
  falseDiscoveryRate: number;
  errorRate: number;
}

export interface ErrorRateReport {
  threshold: number;
  applyQualityGate: boolean;
  totalPairs: number;
  genuinePairs: number;
  impostorPairs: number;
  confusionMatrix: { tp: number; fp: number; tn: number; fn: number };
  falseMatchRate: number;
  falseNonMatchRate: number;
  falseDiscoveryRate: number;
  overallErrorRate: number;
  precision: number;
  recall: number;
  byCondition: Record<string, ConditionMetrics>;
  humanReviewConclusion: string;
}

interface LabeledPair {
  isSamePerson: boolean;
  condition: string;
  similarity: number;
  passesQualityGate: boolean;
}

function createRng(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0xffffffff;
  };
}

function randn(rng: () => number): number {
  const u1 = Math.max(1e-7, rng());
  const u2 = rng();
  return Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
}

function normalize(vec: number[]): number[] {
  let sq = 0;
  for (let i = 0; i < vec.length; i++) sq += vec[i] * vec[i];
  const norm = Math.sqrt(sq) || 1;
  return vec.map((v) => v / norm);
}

function cosineSim(a: number[], b: number[]): number {
  let dot = 0;
  for (let i = 0; i < a.length; i++) dot += a[i] * b[i];
  return Math.max(-1, Math.min(1, dot));
}

function buildLabeledPairs(seed = 2026): LabeledPair[] {
  const DIM = 128;
  const rng = createRng(seed);
  const scenarios: Array<{
    condition: string;
    gNoise: [number, number];
    impAlpha: [number, number];
    blur: [number, number];
    light: [number, number];
    pose: [number, number];
  }> = [
    { condition: 'clean_frontal', gNoise: [0.025, 0.048], impAlpha: [0.05, 0.35], blur: [82, 96], light: [80, 95], pose: [2, 10] },
    { condition: 'low_light_cctv', gNoise: [0.044, 0.076], impAlpha: [0.18, 0.48], blur: [66, 84], light: [48, 66], pose: [5, 16] },
    { condition: 'motion_blur_and_pose', gNoise: [0.056, 0.096], impAlpha: [0.22, 0.54], blur: [44, 68], light: [58, 78], pose: [14, 26] },
    { condition: 'hard_lookalikes', gNoise: [0.032, 0.064], impAlpha: [0.38, 0.64], blur: [76, 92], light: [72, 90], pose: [3, 14] }
  ];

  const randRange = (min: number, max: number) => min + rng() * (max - min);
  const pairs: LabeledPair[] = [];

  for (const s of scenarios) {
    for (let i = 0; i < 30; i++) {
      const base = normalize(Array.from({ length: DIM }, () => randn(rng)));

      const gScale = randRange(s.gNoise[0], s.gNoise[1]);
      const genuine = normalize(base.map((v) => v + randn(rng) * gScale));
      const gBlur = randRange(s.blur[0], s.blur[1]);
      const gLight = randRange(s.light[0], s.light[1]);
      const gPose = randRange(s.pose[0], s.pose[1]);
      const gOverall = (gBlur + gLight + Math.max(0, 100 - gPose * 3)) / 300;
      pairs.push({
        isSamePerson: true,
        condition: s.condition,
        similarity: cosineSim(base, genuine),
        passesQualityGate: gOverall >= 0.55 && gPose <= 32 && gBlur >= 40
      });

      const other = normalize(Array.from({ length: DIM }, () => randn(rng)));
      const alpha = randRange(s.impAlpha[0], s.impAlpha[1]);
      const impostor = normalize(base.map((b, idx) => alpha * b + (1 - alpha) * other[idx]));
      const iBlur = randRange(s.blur[0], s.blur[1]);
      const iLight = randRange(s.light[0], s.light[1]);
      const iPose = randRange(s.pose[0], s.pose[1]);
      const iOverall = (iBlur + iLight + Math.max(0, 100 - iPose * 3)) / 300;
      pairs.push({
        isSamePerson: false,
        condition: s.condition,
        similarity: cosineSim(base, impostor),
        passesQualityGate: iOverall >= 0.55 && iPose <= 32 && iBlur >= 40
      });
    }
  }
  return pairs;
}

const CACHED_DATASET = buildLabeledPairs(2026);

export function evaluateThreshold(threshold: number, applyQualityGate = false): ErrorRateReport {
  let tp = 0;
  let fp = 0;
  let tn = 0;
  let fn = 0;
  const condCounts: Record<string, { tp: number; fp: number; tn: number; fn: number }> = {};

  for (const p of CACHED_DATASET) {
    if (!condCounts[p.condition]) {
      condCounts[p.condition] = { tp: 0, fp: 0, tn: 0, fn: 0 };
    }
    const predicted = (!applyQualityGate || p.passesQualityGate) && p.similarity >= threshold;
    if (p.isSamePerson && predicted) {
      tp++;
      condCounts[p.condition].tp++;
    } else if (!p.isSamePerson && predicted) {
      fp++;
      condCounts[p.condition].fp++;
    } else if (!p.isSamePerson && !predicted) {
      tn++;
      condCounts[p.condition].tn++;
    } else {
      fn++;
      condCounts[p.condition].fn++;
    }
  }

  const total = CACHED_DATASET.length;
  const gen = tp + fn;
  const imp = fp + tn;
  const pred = tp + fp;
  const fmr = imp ? fp / imp : 0;
  const fnmr = gen ? fn / gen : 0;
  const fdr = pred ? fp / pred : 0;
  const err = total ? (fp + fn) / total : 0;
  const precision = pred ? tp / pred : 0;
  const recall = gen ? tp / gen : 0;

  const byCondition: Record<string, ConditionMetrics> = {};
  for (const [cond, c] of Object.entries(condCounts)) {
    const cTotal = c.tp + c.fp + c.tn + c.fn;
    const cGen = c.tp + c.fn;
    const cImp = c.fp + c.tn;
    const cPred = c.tp + c.fp;
    byCondition[cond] = {
      total: cTotal,
      tp: c.tp,
      fp: c.fp,
      tn: c.tn,
      fn: c.fn,
      falseMatchRate: Number((cImp ? c.fp / cImp : 0).toFixed(4)),
      falseNonMatchRate: Number((cGen ? c.fn / cGen : 0).toFixed(4)),
      falseDiscoveryRate: Number((cPred ? c.fp / cPred : 0).toFixed(4)),
      errorRate: Number((cTotal ? (c.fp + c.fn) / cTotal : 0).toFixed(4))
    };
  }

  return {
    threshold: Number(threshold.toFixed(2)),
    applyQualityGate,
    totalPairs: total,
    genuinePairs: gen,
    impostorPairs: imp,
    confusionMatrix: { tp, fp, tn, fn },
    falseMatchRate: Number(fmr.toFixed(4)),
    falseNonMatchRate: Number(fnmr.toFixed(4)),
    falseDiscoveryRate: Number(fdr.toFixed(4)),
    overallErrorRate: Number(err.toFixed(4)),
    precision: Number(precision.toFixed(4)),
    recall: Number(recall.toFixed(4)),
    byCondition,
    humanReviewConclusion: `At threshold ${threshold.toFixed(2)}, ${fp} false leads occurred (FMR=${(fmr * 100).toFixed(1)}%, FDR=${(fdr * 100).toFixed(1)}%) and ${fn} true matches were missed (FNMR=${(fnmr * 100).toFixed(1)}%). Every surfaced match must be verified by a human.`
  };
}

export function evaluateThresholdSweep(
  thresholds = [0.55, 0.65, 0.70, 0.75, 0.80, 0.85, 0.90],
  applyQualityGate = false
): ErrorRateReport[] {
  return thresholds.map((t) => evaluateThreshold(t, applyQualityGate));
}
