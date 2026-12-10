import type { Shot } from './render';

export interface VisualFrameReview {
  name: string;
  matchesComposition: boolean;
  matchesTypography: boolean;
  readable: boolean;
  contentFits: boolean;
  issues: string[];
}
export interface VisionRender {
  shots: Shot[];
  previews: Shot[];
  issues: string[];
}
export interface VisualAttempt {
  attempt: number;
  frames: VisualFrameReview[];
  localIssues: string[];
}
export interface VisionRevision<D> {
  previous: D;
  render: VisionRender;
  feedback: VisualAttempt;
}
export class VisionRejectedError extends Error {}

export function parseVisualReview(raw: unknown, names: string[]): VisualFrameReview[] {
  const frames = (raw as {frames?: unknown})?.frames;
  if (!Array.isArray(frames) || frames.length !== names.length) throw new Error('Visual review frame coverage is incomplete');
  const seen = new Set<string>();
  for (const frame of frames) {
    if (!frame || !names.includes(frame.name) || seen.has(frame.name)) throw new Error('Visual review frame coverage is invalid');
    seen.add(frame.name);
    for (const key of ['matchesComposition','matchesTypography','readable','contentFits']) {
      if (typeof frame[key] !== 'boolean') throw new Error(`Visual review ${key} must be boolean`);
    }
    if (!Array.isArray(frame.issues) || frame.issues.some((s: unknown) => typeof s !== 'string')) {
      throw new Error('Visual review issues are invalid');
    }
    frame.issues = frame.issues.map((s: string) => s.trim()).filter(Boolean);
  }
  return frames as VisualFrameReview[];
}

export async function runReferenceWorkflow<A,D>(input: {
  analyze: () => Promise<A>;
  compose: (analysis: A, revision?: VisionRevision<D>) => Promise<D>;
  render: (design: D) => Promise<VisionRender>;
  review: (analysis: A, rendered: VisionRender, design: D) => Promise<VisualFrameReview[]>;
  onAttempt?: (attempt: VisualAttempt) => Promise<void>;
}) {
  const analysis = await input.analyze();
  let design = await input.compose(analysis);
  const attempts: VisualAttempt[] = [];
  for (let pass = 1; pass <= 3; pass++) {
    const rendered = await input.render(design);
    if (!rendered.shots.length || rendered.previews.length !== rendered.shots.length) {
      throw new VisionRejectedError('Visual review cannot run without every rendered preview');
    }
    const frames = parseVisualReview({frames:await input.review(analysis,rendered,design)}, rendered.shots.map(s=>s.name));
    const attempt = {attempt:pass,frames,localIssues:rendered.issues};
    attempts.push(attempt);
    await input.onAttempt?.(attempt);
    if (pass===3 && frames.some(f=>!f.contentFits)) {
      throw new VisionRejectedError(`Teks terlalu panjang untuk komposisi referensi. Pendekkan: ${frames.filter(f=>!f.contentFits).flatMap(f=>f.issues).join('; ') || 'isi poster'}`);
    }
    if (!rendered.issues.length && frames.every(f=>f.matchesComposition && f.matchesTypography && f.readable && !f.issues.length)) {
      return {analysis,design,rendered,attempts};
    }
    if (pass === 3) {
      throw new VisionRejectedError(`Komposisi referensi belum dapat dipertahankan setelah 3 render. ${[...rendered.issues,...frames.flatMap(f=>f.issues)].join('; ') || 'Evaluasi visual menolak hasil.'}`);
    }
    design = await input.compose(analysis,{previous:design,render:rendered,feedback:attempt});
  }
  throw new VisionRejectedError('Reference composition review did not finish');
}
