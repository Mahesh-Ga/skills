import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, interpolate, useCurrentFrame } from "remotion";
import { SERIF, SANS } from "./fonts";
import { Storyboard, ShortCutPlan, ShortSegment } from "./Film";

/*
  The vertical cut (YouTube Shorts / Instagram Reels / TikTok), 1080×1920, max 60 s (we keep it ≤ 59 s).
  It is built from PARTS of the long film: `short.segments` = several [startSec, endSec] pieces
  (hook → failure → advice → try → payoff) joined with a quick dip to black. (Old style `startSec/endSec` = one piece.)
  Each segment can zoom and re-frame the 16:9 picture:
    zoom 1    = whole 16:9 frame in the middle, blurred copy above and below (default)
    zoom 1.6  = closer, crops the sides (good for faces / two people)
    zoom 3.2  = fills the whole 9:16 height (hard crop — only for one character in the middle)
    focusX / focusY = the point of the 1920×1080 picture to keep in the middle (default 960, 540)
  Reels safe zone: the top ~250 px and bottom ~340 px are covered by the app's buttons and caption,
  so the hook sits at y≈300 and the film title at the bottom is 330 px up.
*/
const BG = 1920 / 1080 + 0.05;
const FADE = 5;

export const shortSegments = (s: ShortCutPlan): ShortSegment[] =>
  s.segments && s.segments.length ? s.segments : [{ startSec: s.startSec ?? 0, endSec: s.endSec ?? 0 }];
export const shortSeconds = (s: ShortCutPlan) => shortSegments(s).reduce((a, g) => a + (g.endSec - g.startSec), 0);

const Segment: React.FC<{ seg: ShortSegment; fps: number; Film: React.FC<{ muted?: boolean }> }> = ({ seg, fps, Film }) => {
  const f = useCurrentFrame();
  const len = Math.round((seg.endSec - seg.startSec) * fps);
  const from = -Math.round(seg.startSec * fps);
  const z = seg.zoom ?? 1;
  const s = (1080 / 1920) * z;
  const hWin = Math.min(1080 * s, 1920);
  const fx = seg.focusX ?? 960, fy = seg.focusY ?? 540;
  const left = Math.min(0, Math.max(1080 - 1920 * s, 540 - fx * s));
  const top = Math.min(0, Math.max(hWin - 1080 * s, hWin / 2 - fy * s));
  const o = interpolate(f, [0, FADE, len - FADE, len], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ opacity: o }}>
      {hWin < 1900 && (
        <AbsoluteFill style={{ overflow: "hidden" }}>
          <div style={{ position: "absolute", width: 1920, height: 1080, left: (1080 - 1920 * BG) / 2, top: (1920 - 1080 * BG) / 2, transform: `scale(${BG})`, transformOrigin: "top left", filter: "blur(18px) brightness(0.5)" }}>
            <Sequence from={from} layout="none"><AbsoluteFill><Film muted /></AbsoluteFill></Sequence>
          </div>
        </AbsoluteFill>
      )}
      <div style={{ position: "absolute", left: 0, top: (1920 - hWin) / 2, width: 1080, height: hWin, overflow: "hidden", boxShadow: "0 0 60px rgba(0,0,0,0.6)" }}>
        <div style={{ position: "absolute", width: 1920, height: 1080, left, top, transform: `scale(${s})`, transformOrigin: "top left" }}>
          <Sequence from={from} layout="none"><AbsoluteFill><Film /></AbsoluteFill></Sequence>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const ShortCut: React.FC<{ storyboard: Storyboard; Film: React.FC<{ muted?: boolean }> }> = ({ storyboard: sb, Film }) => {
  const f = useCurrentFrame();
  const short = sb.short!;
  const segs = shortSegments(short);
  const o = interpolate(f, [0, 10], [0, 1], { extrapolateRight: "clamp" });
  let at = 0;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {segs.map((g, i) => {
        const len = Math.round((g.endSec - g.startSec) * sb.fps);
        const el = <Sequence key={i} from={at} durationInFrames={len}><Segment seg={g} fps={sb.fps} Film={Film} /></Sequence>;
        at += len;
        return el;
      })}
      {(short.voice?.lines ?? []).map((ln, i) => ln.generated && (
        <Sequence key={`v${i}`} from={Math.round(ln.at * sb.fps)} layout="none">
          <Audio src={staticFile(`films/${sb.slug}/voice/v${String(i + 1).padStart(2, "0")}.mp3`)} volume={ln.volume ?? 1} />
        </Sequence>
      ))}
      <div style={{ position: "absolute", top: 300, left: 70, right: 70, textAlign: "center", color: "#F4F1EA", fontFamily: SANS, fontWeight: 700, fontSize: 58, lineHeight: 1.25, opacity: o, textShadow: "0 3px 16px rgba(0,0,0,0.7)" }}>
        {short.hook}
      </div>
      <div style={{ position: "absolute", bottom: 330, left: 0, right: 0, textAlign: "center", color: "#F4F1EA", opacity: o }}>
        <div style={{ fontFamily: SERIF, fontSize: 52, letterSpacing: 14 }}>{sb.title}</div>
        <div style={{ fontFamily: SANS, fontSize: 30, opacity: 0.8, marginTop: 14 }}>Full film on the channel</div>
      </div>
    </AbsoluteFill>
  );
};
