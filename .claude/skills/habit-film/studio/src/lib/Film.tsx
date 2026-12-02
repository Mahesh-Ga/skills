import React from "react";
import { SoundMuted } from "./Sound";
import { SFX_LIBRARY } from "./sfxLibrary";
import { AbsoluteFill, Audio, interpolate, Sequence, Series, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

/*
  Turns storyboard.json + a map of shot components into the finished film.
  Shot order and length come ONLY from storyboard.json, so the plan and the
  video can never drift apart. To change timing, edit storyboard.json.
*/

export type ShotPlan = {
  id: string;
  beat: number; // 1–7, see references/story.md
  kind: "card" | "story" | "montage" | "insert"; // insert = close-up of a key object (phone, calendar, note)
  seconds: number;
  what: string; // one plain sentence: what the viewer sees
  fadeOut?: boolean; // fade to black at the end (big time jumps). Shots before a card fade automatically.
  // sound effects placed by the plan: a built-in library name (no prompt needed), or a new
  // sound made with ElevenLabs by audio.py (give a prompt)
  sfx?: { at: number; name: string; prompt?: string; seconds?: number; volume?: number }[];
  foley?: string[]; // what the shot's code plays (Footsteps, Typing, Writing, Sfx) — for the checker
};

export type ShortSegment = { startSec: number; endSec: number; zoom?: number; focusX?: number; focusY?: number };
export type ShortVoiceLine = { at: number; who: string; text: string; volume?: number; generated?: boolean };
export type ShortCutPlan = { hook: string; voice?: { voices?: Record<string, string>; lines: ShortVoiceLine[] }; segments?: ShortSegment[]; startSec?: number; endSec?: number };
export type Storyboard = {
  slug: string;
  title: string;
  habit: string;
  mode?: "2d" | "3d"; // layered 2D (SVG puppets) or full 3D (Three.js). Default 2d.
  fps: number;
  short?: ShortCutPlan; // the 9:16 vertical cut (Shorts / Reels), built from parts of the film
  music?: { name: string; startSec: number; endSec: number; volume?: number }[];
  // background sound under every scene (room tone, night, rain, city…) — a built-in amb-* sound
  ambience?: { name: string; startSec: number; endSec: number; volume?: number }[];
  shots: ShotPlan[];
};

export type AudioManifest = {
  sfx: string[]; // names of sfx files that really exist in public/films/<slug>/sfx/
  music: string[]; // names of music files that really exist in public/films/<slug>/music/
};

export const filmLength = (sb: Storyboard) =>
  sb.shots.reduce((a, s) => a + Math.round(s.seconds * sb.fps), 0);

const FadeOut: React.FC<{ frames: number; children: React.ReactNode }> = ({ frames, children }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const o = interpolate(frame, [durationInFrames - frames, durationInFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

const Missing: React.FC<{ id: string }> = ({ id }) => (
  <AbsoluteFill style={{ background: "#400", color: "#fff", fontSize: 60, alignItems: "center", justifyContent: "center" }}>
    MISSING SHOT: {id}
  </AbsoluteFill>
);

export const Film: React.FC<{
  storyboard: Storyboard;
  shots: Record<string, React.FC>;
  audio: AudioManifest;
  muted?: boolean; // used for the blurred background copy in Shorts
}> = ({ storyboard: sb, shots, audio, muted = false }) => {
  const fps = sb.fps;
  let cursor = 0;
  const sfxSequences: React.ReactNode[] = [];
  for (const s of sb.shots) {
    const len = Math.round(s.seconds * fps);
    for (const fx of s.sfx ?? []) {
      if (muted) continue;
      // the film's own sound (made by audio.py) wins; else the built-in library; else skip, never crash
      const file = audio.sfx.includes(fx.name) ? `films/${sb.slug}/sfx/${fx.name}.mp3`
        : (SFX_LIBRARY as readonly string[]).includes(fx.name) ? `sfx/${fx.name}.mp3` : null;
      if (!file) continue;
      sfxSequences.push(
        <Sequence key={`${s.id}-${fx.name}-${fx.at}`} from={cursor + Math.round(fx.at * fps)} layout="none">
          <Audio src={staticFile(file)} volume={fx.volume ?? 0.8} />
        </Sequence>
      );
    }
    cursor += len;
  }

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <SoundMuted.Provider value={muted}>
      <Series>
        {sb.shots.map((s, i) => {
          const C = shots[s.id];
          const len = Math.round(s.seconds * fps);
          const body = C ? <C /> : <Missing id={s.id} />;
          // From the study: a fade to black comes before every text card.
          const next = sb.shots[i + 1];
          const fade = s.fadeOut || (s.kind !== "card" && next?.kind === "card");
          return (
            <Series.Sequence key={s.id} durationInFrames={len}>
              {fade ? <FadeOut frames={Math.min(20, Math.floor(len / 2))}>{body}</FadeOut> : body}
            </Series.Sequence>
          );
        })}
      </Series>
      </SoundMuted.Provider>

      {(sb.ambience ?? []).filter((a) => !muted && (SFX_LIBRARY as readonly string[]).includes(a.name)).map((a) => {
        const from = Math.round(a.startSec * fps);
        const dur = Math.round((a.endSec - a.startSec) * fps);
        const v = a.volume ?? 1;
        return (
          <Sequence key={`amb-${a.name}-${a.startSec}`} from={from} durationInFrames={dur} layout="none">
            <Audio src={staticFile(`sfx/${a.name}.mp3`)} loop
              volume={(f) => interpolate(f, [0, fps * 0.5, dur - fps * 0.5, dur], [0, v, v, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
          </Sequence>
        );
      })}

      {(sb.music ?? []).filter((m) => !muted && audio.music.includes(m.name)).map((m) => {
        const from = Math.round(m.startSec * fps);
        const dur = Math.round((m.endSec - m.startSec) * fps);
        return (
          <Sequence key={m.name + m.startSec} from={from} durationInFrames={dur} layout="none">
            <Audio
              src={staticFile(`films/${sb.slug}/music/${m.name}.mp3`)}
              volume={(f) => interpolate(f, [0, fps * 2, dur - fps * 2, dur], [0, m.volume ?? 0.55, m.volume ?? 0.55, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
            />
          </Sequence>
        );
      })}
      {sfxSequences}
    </AbsoluteFill>
  );
};
