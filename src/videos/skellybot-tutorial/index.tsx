import React from "react";
import { loadFont } from "@remotion/google-fonts/Roboto";
import { AbsoluteFill, Audio, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SkellyLogo } from "../../components/SkellyLogo";
import { TapRipple } from "../../components/TapRipple";
import { COLORS } from "../../theme";
import { Home, Drawer, Chrome, Downloads, InstallDialog, UnknownSources, StatusBar } from "./android";
import R from "./rects.json";

const { fontFamily } = loadFont("normal", { weights: ["400", "500", "700"] });
export const meta = { width: 1080, height: 1920, fps: 60, durationInFrames: 3240 };

// Each scene starts at `at`; screens are drawn on a 720x1600 canvas like the real phone.
const SCENES = [
  "home", "chrome", "downloads", "settings", "install", "drawer", "bots", "license", "tos", "tosOn", "active",
] as const;
const AT: Record<(typeof SCENES)[number], number> = {
  home: 215, chrome: 330, downloads: 760, settings: 1150, install: 1680,
  drawer: 2110, bots: 2240, license: 2350, tos: 2525, tosOn: 2650, active: 2765,
};
const APP = 2; // app captures are 360x800, shown at 2x
const xy = (p: number[]) => ({ x: p[0] * APP, y: p[1] * APP + 72 });
const TAPS: { at: number; x: number; y: number }[] = [
  { at: 300, x: 503, y: 1350 },   // Chrome on home screen
  { at: 470, x: 360, y: 1046 },   // Download APK
  { at: 950, x: 330, y: 300 },    // the APK in Downloads
  { at: 1330, x: 570, y: 1000 },  // Settings on the dialog
  { at: 1410, x: 636, y: 520 },   // Allow toggle
  { at: 1830, x: 570, y: 940 },   // INSTALL
  { at: 2060, x: 570, y: 940 },   // OPEN
  { at: 2200, x: 222, y: 1240 },  // SkellyBot in app drawer
  { at: 2340, ...xy(R.navLicense) },
  { at: 2515, ...xy(R.trial) },
  { at: 2645, ...xy(R.agree) },
  { at: 2755, ...xy(R.accept) },
];
const STEPS = [
  [215, "Download the APK", "skellybot.vercel.app/download"],
  [760, "Open the file", "Tap the APK in Downloads"],
  [1150, "Allow this source", "Android asks once"],
  [1680, "Install SkellyBot", "Tap Install, then Open"],
  [2110, "Claim the 7-day trial", "License, then Free 7-Day Trial"],
  [2525, "Agree to the terms", "Read them, then tap Accept & Continue"],
] as const;

const Screen: React.FC<{ id: string; frame: number }> = ({ id, frame }) => {
  if (id === "home") return <Home />;
  if (id === "chrome") return <Chrome progress={interpolate(frame, [485, 700], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} started={frame >= 485} />;
  if (id === "downloads") return <Downloads />;
  if (id === "settings") return <UnknownSources dialog={frame < 1340} on={frame >= 1415} />;
  if (id === "install") return <><Downloads /><InstallDialog state={frame < 1840 ? "ask" : frame < 1980 ? "busy" : "done"} /></>;
  if (id === "drawer") return <Drawer />;
  const file = id === "tosOn" ? "tos-on" : id;
  return (
    <AbsoluteFill style={{ background: "#0c1220" }}>
      <Img src={staticFile(`screens/${file}.png`)} style={{ position: "absolute", top: 72, width: 720, height: 1528 }} />
    </AbsoluteFill>
  );
};

export default function SkellyBotTutorial() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = (from: number) => spring({ fps, frame: frame - from, config: { damping: 200 } });
  let i = 0;
  SCENES.forEach((id, n) => { if (frame >= AT[id]) i = n; });
  const id = SCENES[i];
  const prev = SCENES[Math.max(0, i - 1)];
  const enter = s(AT[id]);
  const step = [...STEPS].reverse().find(([at]) => frame >= at);
  const inPhone = frame >= 215 && frame < 2890;
  const scale = 0.94; // 720x1600 -> 677x1504

  return (
    <AbsoluteFill style={{ background: COLORS.bg, fontFamily, color: "#fff", textAlign: "center" }}>
      <Audio src={staticFile("audio/tutorial-soundtrack.wav")} />
      {!inPhone && (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 36, padding: 80, opacity: s(frame < 215 ? 0 : 2890) }}>
          <SkellyLogo size={160} style={{ borderRadius: 36 }} />
          <div style={{ fontSize: 80, fontWeight: 700 }}>{frame < 215 ? "Install SkellyBot on Android" : "SkellyBot"}</div>
          <div style={{ fontSize: 36, color: COLORS.mu }}>
            {frame < 215 ? "arm64 phones, Android 8+" : "1 trial per device and network"}
          </div>
          {frame >= 2890 && <div style={{ fontSize: 34, background: COLORS.a, padding: "20px 36px", borderRadius: 99 }}>skellybot.vercel.app/download</div>}
        </AbsoluteFill>
      )}
      {inPhone && (
        <>
          {step && (
            <div key={step[1]} style={{ position: "absolute", top: 70, left: 60, right: 60, opacity: s(step[0]) }}>
              <div style={{ fontSize: 60, fontWeight: 700 }}>{step[1]}</div>
              <div style={{ fontSize: 31, color: COLORS.mu, marginTop: 14, lineHeight: 1.35 }}>{step[2]}</div>
            </div>
          )}
          <div style={{ position: "absolute", top: 320, left: (1080 - 720 * scale - 24) / 2, padding: 12, borderRadius: 60, background: "#05070c", boxShadow: "0 0 0 2px #2a3550, 0 40px 90px rgba(0,0,0,.6)", opacity: s(215), transform: `translateY(${(1 - s(215)) * 120}px)` }}>
            <div style={{ width: 720 * scale, height: 1600 * scale, borderRadius: 48, overflow: "hidden", position: "relative" }}>
              <div style={{ position: "absolute", width: 720, height: 1600, transform: `scale(${scale})`, transformOrigin: "0 0", textAlign: "left" }}>
                {enter < 0.999 && <AbsoluteFill><Screen id={prev} frame={frame} /></AbsoluteFill>}
                <AbsoluteFill style={{ opacity: enter, transform: `scale(${0.96 + 0.04 * enter})` }}>
                  <Screen id={id} frame={frame} />
                </AbsoluteFill>
                <StatusBar />
                {TAPS.map((t) => <TapRipple key={t.at} at={t.at} x={t.x} y={t.y} size={150} />)}
              </div>
            </div>
          </div>
        </>
      )}
    </AbsoluteFill>
  );
}
