import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Puppet, PuppetProps } from "../../lib/Puppet";
import { Scene, Backdrop, LightPool, Lamp, Window, Box, Layer, PovHands, Camera } from "../../lib/Stage";
import { OpeningLine, Line, Interstitial, InnerFight, EndCard, TimeLabel, Calendar } from "../../lib/Text";
import { INK, NIGHT, DUSK, WARM, SUNSET, STORY } from "../../lib/palette";
import { Sfx, Footsteps, Typing } from "../../lib/Sound";

/*
  NOW — a dad says "in a minute" until his son stops asking.
  Cast, sets (Study, Bedroom, Fence, Hill) and the rocket are built once and reused.
*/
const FLOOR = 860;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) } as const;

const DAD = { seed: "dad", scale: 1.3, hair: "short" as const, props: [{ type: "hoodie" as const, color: "#6B2A2E" }] };
const THEO = { seed: "theo", scale: 1.15, kid: true, hair: "curls" as const, props: [{ type: "goggles" as const, color: "#7FB8B2" }, { type: "shoes" as const, color: "#7FB8B2" }] };
const NEIGH = { seed: "neigh", scale: 1.25, props: [{ type: "cap" as const, color: "#8E6E4E" }, { type: "glasses" as const, color: "#EDE6D8" }] };

const MOODS = { night: NIGHT, dusk: DUSK, warm: WARM };
type M = keyof typeof MOODS;
const RED = "#C7473D";

// ---------------------------------------------------------------- the rocket (the plant / payoff)
const Rocket: React.FC<{ x: number; y: number; s?: number; cone?: boolean; rot?: number }> = ({ x, y, s = 1, cone = false, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M -34 -80 L -34 70 Q -34 80 -24 80 L 24 80 Q 34 80 34 70 L 34 -80 Z" fill="#B3AEA2" />
    <path d="M -34 -80 L 34 -80 L 34 -70 L -34 -70 Z" fill="#8F8A7F" />
    <path d="M -34 40 L -66 92 L -34 76 Z" fill="#8F8A7F" />
    <path d="M 34 40 L 66 92 L 34 76 Z" fill="#8F8A7F" />
    <circle cx={0} cy={-20} r={15} fill="#4B4F58" /><circle cx={0} cy={-20} r={10} fill="#8FA3B3" opacity={0.8} />
    <rect x={-34} y={20} width={68} height={7} fill="#D7D2C4" opacity={0.7} />
    {cone ? <path d="M -34 -80 Q -30 -150 0 -178 Q 30 -150 34 -80 Z" fill={RED} />
      : <path d="M -34 -80 L -22 -92 L -8 -82 L 6 -94 L 20 -82 L 34 -80" fill="none" stroke="#8F8A7F" strokeWidth={4} />}
  </g>
);
const Cone: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}><path d="M -34 0 Q -30 -70 0 -98 Q 30 -70 34 0 Z" fill={RED} /></g>
);

type Toy = "rocket" | "ball" | "cards" | "book" | "drawing" | "none";
const ToyShape: React.FC<{ kind: Toy; x: number; y: number }> = ({ kind, x, y }) => {
  if (kind === "rocket") return <Rocket x={x} y={y} s={0.55} />;
  if (kind === "ball") return <circle cx={x} cy={y + 14} r={30} fill="#7C8594" />;
  if (kind === "cards") return <g><rect x={x - 26} y={y - 26} width={46} height={64} rx={5} fill="#D7D2C4" transform={`rotate(-10 ${x} ${y})`} /><rect x={x - 12} y={y - 30} width={46} height={64} rx={5} fill="#EDE6D8" transform={`rotate(8 ${x} ${y})`} /></g>;
  if (kind === "book") return <g><rect x={x - 32} y={y - 22} width={64} height={52} rx={4} fill="#7A6C5A" /><rect x={x - 28} y={y - 18} width={56} height={44} rx={3} fill="#E5DDCB" /></g>;
  if (kind === "drawing") return <g><rect x={x - 34} y={y - 30} width={68} height={56} fill="#EDE6D8" /><path d={`M ${x - 22} ${y + 10} q 12 -34 24 0 t 24 -6`} stroke="#6B7A90" strokeWidth={4} fill="none" /></g>;
  return null;
};

// ---------------------------------------------------------------- the study (the loop's set)
const StudyBG: React.FC<{ mood: M; closed: boolean }> = ({ mood, closed }) => {
  const m = MOODS[mood];
  const warm = mood === "warm";
  return (
    <g>
      <Backdrop mood={mood} horizon={FLOOR} indoor />
      {/* the hall entrance on the left: the light the boy stands in */}
      <rect x={90} y={300} width={240} height={FLOOR - 300} fill={m.lamp} opacity={warm ? 0.55 : 0.4} />
      <LightPool x={230} y={FLOOR + 10} r={420} flat={0.2} color={m.lamp} strength={0.5} />
      <g fill={INK}><rect x={80} y={290} width={14} height={FLOOR - 290} /><rect x={326} y={290} width={14} height={FLOOR - 290} /><rect x={80} y={282} width={260} height={16} /></g>
      <Layer blur={2}>
        <Box x={560} y={360} w={320} h={16} color={warm ? "#8A735A" : "#222733"} />
        <Box x={560} y={560} w={320} h={16} color={warm ? "#8A735A" : "#222733"} />
        {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={575 + i * 50} y={300 + (i % 2) * 8} width={36} height={60 - (i % 2) * 8} fill={warm ? "#A89B84" : "#2F3644"} />)}
        {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={580 + i * 58} y={500 + (i % 3) * 6} width={42} height={60 - (i % 3) * 6} fill={warm ? "#A89B84" : "#2B313E"} />)}
      </Layer>
      <Lamp x={1700} floorY={FLOOR} kind="floor" color={m.lamp} height={520} on={warm ? 0.8 : 0.9} />
      {/* desk + chair */}
      <Box x={1110} y={655} w={560} h={22} color={warm ? "#8A735A" : "#1A1D25"} r={4} />
      <Box x={1130} y={677} w={20} h={FLOOR - 677} color={warm ? "#7A6550" : "#16181F"} r={2} />
      <Box x={1620} y={677} w={20} h={FLOOR - 677} color={warm ? "#7A6550" : "#16181F"} r={2} />
      <g fill={warm ? "#6E5A45" : "#14161C"}><rect x={905} y={640} width={16} height={150} rx={6} /><rect x={905} y={770} width={130} height={14} rx={6} /><rect x={965} y={784} width={10} height={FLOOR - 784} /></g>
      {/* laptop, side-on: base + thin screen. closed = a flat slab */}
      {closed ? <Box x={1230} y={632} w={210} h={22} color={warm ? "#9A9186" : "#2A2F3A"} r={4} /> : (
        <g>
          <LightPool x={1330} y={560} r={420} color="#CFE3FF" strength={0.38} />
          <Box x={1230} y={640} w={210} h={14} color="#2F3542" r={4} />
          <g transform="rotate(-12 1236 640)"><rect x={1230} y={512} width={12} height={130} rx={4} fill="#DCE6F4" /></g>
        </g>
      )}
    </g>
  );
};

const Study: React.FC<{
  mood?: M; closed?: boolean; overlay?: React.ReactNode; camera?: Camera;
  dad?: Partial<PuppetProps> | null; theo?: (Partial<PuppetProps> & { toy?: Toy }) | null; typing?: boolean;
}> = ({ mood = "night", closed = false, overlay, camera, dad, theo, typing = true }) => {
  const f = useCurrentFrame();
  const m = MOODS[mood];
  const w = typing ? Math.sin(f * 0.9) * 6 : 0;
  const tp = theo ?? null;
  const tf = tp?.facing ?? 1;
  return (
    <Scene mood={mood} camera={camera} overlay={overlay}>
      <StudyBG mood={mood} closed={closed} />
      {dad !== null && (
        <Puppet x={1010} y={FLOOR} sit facing={1} emotion="tired" rim={m.rim}
          pose={typing ? { armL: 52 + w, armR: 52 - w, elbowL: 40, elbowR: 40 } : { armL: 30, armR: 30, elbowL: 40, elbowR: 40 }}
          {...DAD} {...dad} />
      )}
      {tp && (
        <>
          <Puppet x={380} y={FLOOR} facing={1} emotion="neutral" rim={m.rim} pose={{ armR: 75, elbowR: -20 }} {...THEO} {...tp} />
          {tp.toy && tp.toy !== "none" && <ToyShape kind={tp.toy} x={(tp.x ?? 380) + 58 * tf} y={FLOOR - 190} />}
        </>
      )}
    </Scene>
  );
};

const DAD_LINE = { x: 1010, y: 410 };
const THEO_LINE = { x: 380, y: 480 };

// ---------------------------------------------------------------- the bedroom
const BedroomBG: React.FC<{ mood: M }> = ({ mood }) => {
  const m = MOODS[mood];
  const warm = mood === "warm";
  return (
    <g>
      <Backdrop mood={mood} horizon={FLOOR} indoor />
      <rect x={90} y={300} width={240} height={FLOOR - 300} fill={m.lamp} opacity={warm ? 0.5 : 0.5} />
      <LightPool x={230} y={FLOOR + 10} r={420} flat={0.2} color={m.lamp} strength={0.5} />
      <g fill={INK}><rect x={80} y={290} width={14} height={FLOOR - 290} /><rect x={326} y={290} width={14} height={FLOOR - 290} /><rect x={80} y={282} width={260} height={16} /></g>
      <Layer blur={1.5}><Window x={1000} y={240} w={300} h={340} glass={warm ? "#CFE2EE" : "#1A2232"} grid /></Layer>
      <Box x={1380} y={700} w={520} h={120} color={warm ? "#8A735A" : "#1C1F28"} r={14} />
      <Box x={1380} y={640} w={520} h={70} color={warm ? "#B9AE9C" : "#2A2F3A"} r={20} />
      <Lamp x={640} floorY={FLOOR} kind="floor" color={m.lamp} height={400} on={0.95} />
      <ellipse cx={830} cy={FLOOR + 30} rx={420} ry={34} fill={warm ? "#9A7F66" : "#20242D"} opacity={0.9} />
      {/* a shelf of small things */}
      <Layer blur={2}><Box x={1000} y={640} w={0} h={0} /></Layer>
    </g>
  );
};
const Beanbag: React.FC<{ x: number; warm?: boolean }> = ({ x, warm }) => (
  <ellipse cx={x} cy={FLOOR - 28} rx={96} ry={56} fill={warm ? "#7C6A58" : "#242830"} />
);

// ---------------------------------------------------------------- outside the house
const Outside: React.FC<{ dadX: number; dadWalk?: number; overlay?: React.ReactNode; camera?: Camera; dadEmotion?: "sad" | "neutral" }> = ({ dadX, dadWalk = 0, overlay, camera, dadEmotion = "neutral" }) => (
  <Scene mood="dusk" camera={camera} overlay={overlay}>
    <Backdrop mood="dusk" horizon={FLOOR} />
    <Layer blur={3}>
      {[0, 1, 2, 3].map((i) => <g key={i}><Box x={200 + i * 480} y={380 - (i % 2) * 50} w={380} h={FLOOR - 380 + (i % 2) * 50} color="#2B2733" r={4} /><rect x={260 + i * 480} y={470} width={70} height={90} fill={DUSK.lamp} opacity={0.5} /></g>)}
    </Layer>
    <Lamp x={1620} floorY={FLOOR} kind="street" color={DUSK.lamp} />
    <Puppet x={1300} y={FLOOR} facing={-1} emotion="neutral" rim={DUSK.rim} pose={{ armR: 40, elbowR: 30 }} {...NEIGH} />
    <Puppet x={dadX} y={FLOOR} facing={1} emotion={dadEmotion} walk={dadWalk} pose={dadEmotion === "sad" ? { slump: 0.5 } : undefined} rim={DUSK.rim} {...DAD} />
    {dadX > 0 && <ellipse cx={dadX + 70} cy={FLOOR - 120} rx={32} ry={40} fill="#2F2D36" />}
    <g fill="#4A4452">{Array.from({ length: 14 }).map((_, i) => <rect key={i} x={880 + i * 62} y={FLOOR - 120} width={34} height={118} rx={4} />)}<rect x={860} y={FLOOR - 95} width={900} height={14} /></g>
  </Scene>
);

// ---------------------------------------------------------------- the hill
const Hill: React.FC<{ children?: React.ReactNode; overlay?: React.ReactNode; camera?: Camera }> = ({ children, overlay, camera }) => (
  <Scene mood="sunset" camera={camera} overlay={overlay}>
    <Backdrop mood="sunset" horizon={FLOOR} />
    <circle cx={1450} cy={470} r={230} fill="#FFC99A" opacity={0.35} style={{ filter: "blur(30px)" }} />
    <circle cx={1450} cy={470} r={90} fill="#FFE3D2" opacity={0.9} />
    <Layer blur={3}><path d="M -100 640 Q 500 480 1000 600 T 2100 560 L 2100 1100 L -100 1100 Z" fill="#8A9D6A" /></Layer>
    <path d="M -100 840 Q 700 760 1300 820 T 2100 800 L 2100 1100 L -100 1100 Z" fill="#6FA052" />
    {children}
  </Scene>
);

// ================================================================= BEAT 1
export const s01 = () => <OpeningLine text="A minute is longer for a child." />;

// ================================================================= BEAT 2 — the habit
export const s02: React.FC = () => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, 70], [60, 380], ease);
  const walking = f < 70;
  const sad = f > 190;
  return (
    <>
      <Footsteps from={0} to={69} walk={1} surface="floor" seed="theo" volume={0.5} />
      <Typing to={299} volume={0.4} />
      <Study
        overlay={<>
          <Line text="Dad? Play?" voice="say" x={380} y={500} delay={85} hold={90} />
          <Line text="In a minute." voice="think" x={DAD_LINE.x} y={DAD_LINE.y} delay={170} />
        </>}
        theo={{ x, walk: walking ? 1 : 0, emotion: sad ? "sad" : walking ? "neutral" : "happy", toy: "rocket", pose: { armR: 75, elbowR: -20, slump: sad ? 0.3 : 0 } }}
        camera={{ type: "drift", amount: 30 }}
      />
    </>
  );
};

export const s03 = () => (
  <>
    <Typing to={149} volume={0.9} seed="d2" /><Sfx name="mouse-click" at={50} volume={0.9} /><Sfx name="sigh" at={100} volume={0.7} />
    <Study
      theo={null}
      dad={{ emotion: "focused" }}
      camera={{ type: "push", amount: 0.55, focusX: 1010, focusY: 560 }}
      overlay={<Line text="Almost done." voice="think" x={900} y={300} delay={40} />}
    />
  </>
);

export const s04: React.FC = () => (
  <Scene mood="night" overlay={null}>
    <Backdrop mood="night" horizon={FLOOR} indoor />
    <LightPool x={960} y={520} r={560} color={NIGHT.lamp} strength={0.3} />
    <PovHands holding={<Rocket x={960} y={560} s={2.1} rot={4} />} />
  </Scene>
);

const CLOCKS: [string, Toy, number][] = [["6:10 PM", "rocket", 0.1], ["6:40 PM", "ball", 0.2], ["7:05 PM", "cards", 0.3], ["7:30 PM", "book", 0.4], ["8:00 PM", "drawing", 0.55], ["8:20 PM", "rocket", 0.65], ["8:40 PM", "none", 0.8]];
const Loop: React.FC<{ i: number }> = ({ i }) => {
  const [clock, toy, slump] = CLOCKS[i];
  return (
    <>
    <Sfx name="cup-down" at={3} volume={0.9} rate={0.9 + i * 0.04} /><Sfx name="mouse-click" at={15} volume={0.9} />
    <Study
      theo={{ toy, emotion: slump > 0.5 ? "sad" : "neutral", pose: { armR: 60 - slump * 40, elbowR: -20, slump } }}
      overlay={<><Line text="In a minute." voice="think" x={DAD_LINE.x} y={DAD_LINE.y} /><TimeLabel text={clock} position="top-left" /></>}
    />
    </>
  );
};
export const s05 = () => <Loop i={0} />;
export const s06 = () => <Loop i={1} />;
export const s07 = () => <Loop i={2} />;
export const s08 = () => <Loop i={3} />;
export const s09 = () => <Loop i={4} />;
export const s10 = () => <Loop i={5} />;
export const s11 = () => <Loop i={6} />;

// ================================================================= BEAT 3 — the failure
export const s12: React.FC = () => {
  const f = useCurrentFrame();
  const leaving = f >= 175;
  const x = interpolate(f, [175, 290], [380, 90], ease);
  const slump = interpolate(f, [120, 170], [0.35, 0.75], clamp);
  return (
    <>
      <Typing to={150} volume={0.4} seed="d3" />
      <Footsteps from={175} to={290} walk={1} surface="floor" seed="theo2" volume={0.45} />
      <Study
        overlay={<>
          <Line text="...Dad?" voice="say" x={THEO_LINE.x} y={500} delay={30} hold={60} size={38} />
          <Line text="In a minute." voice="think" x={DAD_LINE.x} y={DAD_LINE.y} delay={100} />
        </>}
        theo={{ x, facing: leaving ? -1 : 1, walk: leaving ? 1 : 0, emotion: "sad", toy: "rocket", pose: { armR: f < 120 ? 60 : 12, elbowR: -10, slump } }}
        camera={{ type: "push", amount: 0.06, focusX: 700, focusY: 600 }}
      />
    </>
  );
};

const EMPTY: [string, string][] = [["9:05 PM", "Almost done."], ["9:20 PM", "One more."], ["9:40 PM", "In a minute."], ["10:00 PM", "Almost done."], ["10:30 PM", "In a minute."]];
const Empty: React.FC<{ i: number }> = ({ i }) => (
  <><Sfx name="cup-down" at={3} volume={0.9} rate={1 - i * 0.03} /><Sfx name="mouse-click" at={15} volume={0.9} />
  <Study theo={null} dad={{ emotion: "tired" }}
    overlay={<><Line text={EMPTY[i][1]} voice="think" x={DAD_LINE.x} y={DAD_LINE.y} /><TimeLabel text={EMPTY[i][0]} position="top-left" /></>} /></>
);
export const s13 = () => <Empty i={0} />;
export const s14 = () => <Empty i={1} />;
export const s15 = () => <Empty i={2} />;
export const s16 = () => <Empty i={3} />;
export const s17 = () => <Empty i={4} />;

export const s18: React.FC = () => {
  const f = useCurrentFrame();
  const standing = f >= 70;
  const x = interpolate(f, [80, 170], [1010, 440], ease);
  const walking = f >= 80 && f < 170;
  return (
    <>
      <Sfx name="cloth" at={68} volume={0.5} />
      <Footsteps from={80} to={169} walk={1} surface="floor" seed="dad" />
      <Study theo={null} typing={!standing} closed={false}
        dad={standing ? { x, sit: false, facing: -1, walk: walking ? 1 : 0, emotion: "surprised", pose: { slump: 0.2 } } : { emotion: "focused" }}
        overlay={<Line text="Theo?" voice="say" x={430} y={400} delay={172} />}
        camera={{ type: "push", amount: 0.05, focusX: 600, focusY: 600 }} />
    </>
  );
};

export const s19: React.FC = () => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, 45], [60, 235], ease);
  const walking = f < 45;
  return (
    <>
      <Footsteps from={0} to={44} walk={1} surface="floor" seed="dad3" />
      <Scene mood="night" camera={{ type: "push", amount: 0.08, focusX: 800, focusY: 640 }}
        overlay={<>
          <Line text="Theo?" voice="say" x={260} y={430} delay={60} hold={70} />
          <Line text="It's okay." voice="say" x={800} y={520} delay={170} />
        </>}>
        <BedroomBG mood="night" />
        <Beanbag x={800} />
        <Puppet x={800} y={FLOOR} sit facing={1} emotion="sad" pose={{ slump: 0.7, armR: 40, elbowR: 50 }} rim={NIGHT.rim} {...THEO} />
        <Rocket x={900} y={FLOOR - 140} s={0.6} rot={20} />
        <Puppet x={x} y={FLOOR} facing={1} walk={walking ? 1 : 0} emotion="sad" pose={{ slump: 0.5 }} rim={NIGHT.rim} {...DAD} />
      </Scene>
    </>
  );
};

export const s20 = () => (
  <Scene mood="night" camera={{ type: "push", amount: 0.6, focusX: 800, focusY: 580 }}>
    <BedroomBG mood="night" />
    <Beanbag x={800} />
    <Puppet x={800} y={FLOOR} sit facing={1} emotion="sad" pose={{ slump: 0.8, armR: 40, elbowR: 50 }} rim={NIGHT.rim} {...THEO} />
    <Rocket x={900} y={FLOOR - 140} s={0.6} rot={20} />
  </Scene>
);

export const s21 = () => (
  <Scene mood="night" camera={{ type: "push", amount: 0.1, focusX: 960, focusY: 640 }}>
    <Backdrop mood="night" horizon={500} indoor />
    <rect x={-100} y={500} width={2200} height={700} fill="#242830" />
    <LightPool x={900} y={720} r={620} color={NIGHT.lamp} strength={0.35} flat={0.6} />
    <Rocket x={780} y={680} s={2.2} rot={84} />
    <Cone x={1420} y={800} s={2.1} rot={-20} />
  </Scene>
);

export const s22 = () => <Interstitial words={["Minutes.", "Evenings.", "Childhood."]} />;

// ================================================================= BEAT 4 — the outside voice
export const s23: React.FC = () => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, 120], [160, 700], ease);
  return (
    <>
      <Footsteps from={0} to={119} walk={1} surface="street" seed="dad4" volume={0.5} />
      <Outside dadX={x} dadWalk={f < 120 ? 1 : 0} dadEmotion={f < 120 ? "neutral" : "sad"}
        camera={{ type: "drift", amount: 30 }}
        overlay={<Line text="Mine stopped asking." voice="say" x={1300} y={440} delay={160} />} />
    </>
  );
};
export const s24 = () => <Outside dadX={700} dadEmotion="sad" camera={{ type: "push", amount: 0.6, focusX: 700, focusY: 560 }} />;
export const s25 = () => (
  <><Sfx name="cloth" at={80} volume={0.7} /><Sfx name="sigh" at={120} volume={0.6} />
  <Outside dadX={-400} camera={{ type: "push", amount: 0.55, focusX: 1300, focusY: 560 }}
    overlay={<Line text="Work waits. Boys don't." voice="advice" x={1200} y={260} delay={35} />} /></>
);
export const s26 = () => (
  <Scene mood="dusk" camera={{ type: "push", amount: 0.15, focusX: 960, focusY: 520 }}>
    <Backdrop mood="dusk" horizon={FLOOR} />
    <Box x={500} y={100} w={920} h={800} color="#2B2733" r={4} />
    <Window x={760} y={260} w={400} h={400} glass={DUSK.lamp} frame="#1A1820" grid />
    <LightPool x={960} y={460} r={520} color={DUSK.lamp} strength={0.35} />
    <g fill={INK}><circle cx={950} cy={520} r={52} /><path d="M 870 660 Q 870 580 950 580 Q 1030 580 1030 660 Z" /></g>
    <Rocket x={1060} y={600} s={0.34} rot={12} />
  </Scene>
);

// ================================================================= BEAT 5 — the clumsy try
export const s27: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <Typing to={120} volume={0.4} seed="d5" />
      <Study mood="dusk" typing={f < 130}
        theo={{ toy: "rocket", emotion: "sad", pose: { armR: 60, elbowR: -20, slump: 0.4 } }}
        dad={{ emotion: f < 130 ? "tired" : "focused" }}
        camera={{ type: "push", amount: 0.07, focusX: 700, focusY: 600 }}
        overlay={<InnerFight urges={["In a minute.", "Just this email.", "Almost done."]} advice="Now." cx={1010} cy={300} adviceDelay={130} />} />
    </>
  );
};

export const s28: React.FC = () => {
  const f = useCurrentFrame();
  const fx = 1180 + Math.sin(f / 5) * 6;
  const fy = interpolate(f, [0, 70, 110], [1000, 800, 880], ease) + Math.sin(f / 4) * 5;
  return (
    <>
      <Sfx name="key-4" at={6} volume={0.45} /><Sfx name="key-2" at={22} volume={0.4} /><Sfx name="key-5" at={36} volume={0.4} />
      <Scene mood="dusk" camera={{ type: "push", amount: 0.08, focusX: 1100, focusY: 600 }}>
        <rect x={-100} y={-100} width={2200} height={1300} fill="#17171C" />
        <rect x={300} y={120} width={1320} height={720} rx={16} fill="#D6DFEC" opacity={0.9} />
        <g fill="#8E99AB">{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={380} y={200 + i * 58} width={900 - i * 90} height={20} rx={6} />)}</g>
        <rect x={1220} y={640} width={290} height={100} rx={18} fill={STORY.calm} />
        <text x={1365} y={706} textAnchor="middle" fontSize={50} fill="#EEF3FA" fontFamily="sans-serif">Send</text>
        <path d={`M ${fx + 120} 1180 L ${fx + 20} ${fy + 60}`} stroke={INK} strokeWidth={96} strokeLinecap="round" />
        <circle cx={fx} cy={fy} r={32} fill={INK} />
      </Scene>
    </>
  );
};

export const s29: React.FC = () => {
  const f = useCurrentFrame();
  const closed = f >= 8;
  const standing = f >= 24;
  const x = interpolate(f, [50, 125], [1010, 520], ease);
  const walking = f >= 50 && f < 125;
  const theoHappy = f > 135;
  return (
    <>
      <Footsteps from={50} to={124} walk={1} surface="floor" seed="dad5" volume={0.5} />
      <Study mood="dusk" closed={closed} typing={false}
        dad={standing ? { x, sit: false, facing: -1, walk: walking ? 1 : 0, emotion: "focused", pose: { slump: 0 } } : { emotion: "focused" }}
        theo={{ toy: "rocket", emotion: theoHappy ? "happy" : f > 100 ? "surprised" : "sad", blush: theoHappy, pose: { armR: 60, elbowR: -20, slump: theoHappy ? 0 : 0.4 } }}
        overlay={<>
          <Line text="Now." voice="say" x={900} y={410} delay={40} hold={70} />
          <Line text="Really?" voice="say" x={380} y={500} delay={125} />
        </>} />
    </>
  );
};

// ================================================================= BEAT 6 — the payoff
export const s30: React.FC = () => {
  const f = useCurrentFrame();
  const coneX = interpolate(f, [60, 170], [1020, 840], ease);
  const coneY = interpolate(f, [60, 170], [FLOOR - 120, FLOOR - 275], ease);
  const placed = f >= 170;
  return (
    <Scene mood="warm" camera={{ type: "push", amount: 0.12, focusX: 850, focusY: 650 }}>
      <BedroomBG mood="warm" />
      <Beanbag x={700} warm /><Beanbag x={990} warm />
      <Puppet x={700} y={FLOOR} sit facing={1} emotion="happy" pose={{ armR: 70, elbowR: -10 }} rim={WARM.rim} {...DAD} />
      <Puppet x={990} y={FLOOR} sit facing={-1} emotion="happy" blush pose={{ armR: f < 170 ? 50 : 80, elbowR: 10 }} rim={WARM.rim} {...THEO} />
      <Rocket x={845} y={FLOOR - 170} s={0.65} cone={placed} />
      {!placed && <Cone x={coneX} y={coneY} s={0.65} rot={interpolate(f, [60, 170], [30, 0], clamp)} />}
    </Scene>
  );
};

export const s31 = () => (
  <Scene mood="warm" camera={{ type: "push", amount: 0.1, focusX: 960, focusY: 500 }}>
    <Backdrop mood="warm" horizon={FLOOR} indoor />
    <LightPool x={960} y={520} r={620} color={WARM.lamp} strength={0.45} />
    <PovHands holding={<Rocket x={960} y={560} s={2.1} cone rot={-4} />} rim={WARM.rim} />
  </Scene>
);

type Play = "cards" | "ball" | "book" | "drawing" | "rocket";
const PlayRoom: React.FC<{ kind: Play }> = ({ kind }) => {
  const f = useCurrentFrame();
  const bob = Math.sin(f / 4) * 14;
  return (
    <Scene mood="warm" camera={{ type: "drift", amount: 20 }}>
      <BedroomBG mood="warm" />
      <Beanbag x={700} warm /><Beanbag x={990} warm />
      <Puppet x={700} y={FLOOR} sit facing={1} emotion="happy" pose={{ armR: 70, elbowR: kind === "book" ? -60 : -10 }} rim={WARM.rim} {...DAD} />
      <Puppet x={990} y={FLOOR} sit facing={-1} emotion="happy" blush pose={{ armR: 60, elbowR: 10 }} rim={WARM.rim} {...THEO} />
      {kind === "cards" && <ToyShape kind="cards" x={845} y={FLOOR - 120} />}
      {kind === "ball" && <circle cx={845} cy={FLOOR - 190 + bob * 3} r={30} fill="#8A92A2" />}
      {kind === "book" && <ToyShape kind="book" x={845} y={FLOOR - 190} />}
      {kind === "drawing" && <ToyShape kind="drawing" x={845} y={FLOOR - 190} />}
      {kind === "rocket" && <Rocket x={845} y={FLOOR - 230 + bob} s={0.55} cone rot={bob} />}
    </Scene>
  );
};
export const s32 = () => <PlayRoom kind="cards" />;
export const s33 = () => <PlayRoom kind="ball" />;
export const s34 = () => <PlayRoom kind="book" />;
export const s35 = () => <PlayRoom kind="drawing" />;
export const s36 = () => <PlayRoom kind="rocket" />;

const MARKS: "check"[] = Array(21).fill("check");
export const s37: React.FC = () => {
  const { durationInFrames } = useVideoConfig();
  const markFrame = (i: number) => 8 + ((i + 1) * (durationInFrames - 18)) / MARKS.length;
  return (
    <>
      {MARKS.map((_, i) => <Sfx key={i} name="marker-tap" at={markFrame(i) - 2} volume={0.3} rate={0.9 + (i % 3) * 0.08} />)}
      <Calendar title="OCTOBER" marks={MARKS} />
      <TimeLabel text="A FEW WEEKS LATER" position="bottom" />
    </>
  );
};

// the loop's framing again — opposite result
export const s38: React.FC = () => {
  const f = useCurrentFrame();
  const closed = f >= 50;
  const standing = f >= 66;
  const x = interpolate(f, [80, 140], [1010, 560], ease);
  const walking = f >= 80 && f < 140;
  return (
    <>
      <Typing to={49} volume={0.4} seed="d6" />
      <Footsteps from={80} to={139} walk={1} surface="floor" seed="dad6" volume={0.5} />
      <Study mood="warm" closed={closed} typing={!closed}
        dad={standing ? { x, sit: false, facing: -1, walk: walking ? 1 : 0, emotion: "happy", pose: { slump: 0 } } : { emotion: "neutral" }}
        theo={{ emotion: "happy", blush: true, toy: "rocket", pose: { armR: 60, elbowR: -20 } }}
        overlay={<>
          <Line text="Dad? Pl—" voice="say" x={380} y={500} delay={14} hold={30} />
          <Line text="Now!" voice="say" x={1010} y={410} delay={52} size={56} />
        </>} />
    </>
  );
};

export const s39: React.FC = () => {
  const f = useCurrentFrame();
  const throwAt = 70, land = 190;
  const t = interpolate(f, [throwAt, land], [0, 1], clamp);
  const rx = interpolate(t, [0, 1], [610, 1560]);
  const ry = interpolate(t, [0, 1], [680, 820]) - Math.sin(t * Math.PI) * 420;
  const vx = 950, vy = (820 - 680) - Math.cos(t * Math.PI) * Math.PI * 420;
  const rot = t >= 1 ? 78 : (Math.atan2(vx, -vy) * 180) / Math.PI;
  const held = f < throwAt;
  const run = f >= 120 && f < 230;
  const theoX = interpolate(f, [120, 230], [500, 1290], ease);
  const dadX = interpolate(f, [135, 240], [330, 1110], ease);
  const cheer = f >= 245;
  return (
    <>
      <Footsteps from={120} to={229} walk={2.2} surface="grass" seed="t7" volume={0.45} />
      <Footsteps from={135} to={239} walk={2.2} surface="grass" seed="d7" volume={0.5} />
      <Hill camera={{ type: "pan", from: 0, to: 40 }}>
        <Puppet x={f < 120 ? 500 : theoX} y={FLOOR} facing={1} walk={run ? 2.2 : 0} emotion="happy" blush
          pose={f >= 55 && f < 100 ? { armR: 150, elbowR: 10 } : cheer ? { armR: 160, armL: 150 } : { armR: 60, elbowR: -20 }} rim={SUNSET.rim} {...THEO} />
        <Puppet x={f < 135 ? 330 : dadX} y={FLOOR} facing={1} walk={f >= 135 && f < 240 ? 2.2 : 0} emotion="happy"
          pose={cheer ? { armR: 160, armL: 150 } : { armR: 30 }} rim={SUNSET.rim} {...DAD} />
        {held ? <Rocket x={570} y={FLOOR - 190} s={0.5} cone /> : <Rocket x={rx} y={ry} s={0.5} cone rot={rot} />}
      </Hill>
    </>
  );
};

export const s40 = () => (
  <Hill camera={{ type: "push", amount: 0.6, focusX: 900, focusY: 600 }}>
    <Puppet x={780} y={FLOOR} facing={1} emotion="happy" pose={{ armR: 30 }} rim={SUNSET.rim} {...DAD} />
    <Puppet x={1000} y={FLOOR} facing={1} emotion="happy" blush pose={{ armR: 30 }} rim={SUNSET.rim} {...THEO} />
  </Hill>
);

// ================================================================= BEAT 7
export const s41 = () => <EndCard title="NOW" tagline="A minute is a long time to a boy." />;
