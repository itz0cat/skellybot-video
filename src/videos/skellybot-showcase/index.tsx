import React from "react";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadJetBrains } from "@remotion/google-fonts/JetBrainsMono";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BotsScreen } from "../../components/BotsScreen";
import { ConfigScreen } from "../../components/ConfigScreen";
import { ConsoleScreen } from "../../components/ConsoleScreen";
import { AppTab, PhoneFrame } from "../../components/PhoneFrame";
import { SkellyLogo } from "../../components/SkellyLogo";
import { TapRipple } from "../../components/TapRipple";
import {
  COLORS,
  EASE_IN_OUT,
  FONT_SANS,
  SPRING_GENTLE,
  SPRING_SMOOTH,
  SPRING_SNAPPY,
} from "../../theme";

loadInter("normal", { weights: ["400", "500", "600", "700", "800"] });
loadJetBrains("normal", { weights: ["400", "500", "600", "700"] });

export const meta = {
  width: 1080,
  height: 1920,
  fps: 60,
  durationInFrames: 1800, // 30.0s exact
};

const SCREEN_CAP = [
  { start: 210, end: 640, kicker: "Bots dashboard", title: "One tap. All bots live." },
  { start: 640, end: 1060, kicker: "Live console", title: "Real-time logs & commands." },
  { start: 1060, end: 1470, kicker: "Macros & config", title: "Tune delays & tap save." },
];

export default function SkellyBotShowcase() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ---- Subtle ambient background drift ----
  const glowDriftX = Math.sin(frame * 0.012) * 80;
  const glowDriftY = Math.cos(frame * 0.009) * 60;

  // ---- Beat 1: Hook (0–230f) ----
  const hookLogo = spring({ fps, frame: Math.max(0, frame - 6), config: SPRING_SMOOTH });
  const hookWords = ["Bones", "stack", "while", "you", "sleep."];
  const hookSub = spring({ fps, frame: Math.max(0, frame - 68), config: SPRING_SMOOTH });
  const hookExit = interpolate(frame, [165, 228], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_IN_OUT,
  });

  // ---- Beat 2–4: Continuous Mobile App Tour inside PhoneFrame (170–1500f) ----
  const phoneEnter = spring({ fps, frame: Math.max(0, frame - 170), config: SPRING_GENTLE });
  const phoneExit = interpolate(frame, [1435, 1525], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_IN_OUT,
  });
  const phoneFloat = Math.sin(frame * 0.032) * 6;
  const phoneOpacity = interpolate(phoneEnter, [0, 1], [0, 1]) * (1 - phoneExit);
  const phoneScale = (0.86 + phoneEnter * 0.14) * (1 - phoneExit * 0.12) * 1.16;
  const phoneY = (1 - phoneEnter) * 150 - phoneExit * 60 + phoneFloat;
  const phoneBlur = phoneExit * 18;

  // Tab switch timelines (inside PhoneFrame)
  const toConsole = spring({ fps, frame: Math.max(0, frame - 635), config: SPRING_SMOOTH });
  const toConfig = spring({ fps, frame: Math.max(0, frame - 1055), config: SPRING_SMOOTH });
  const tabProgress = toConsole + toConfig; // 0 -> 1 -> 2
  const activeTab: AppTab = frame < 640 ? "bots" : frame < 1060 ? "console" : "config";

  // Active bot count reacts to the Start All tap ripple (at global frame 335)
  const activeBotsCount = frame < 345 ? 0 : frame < 358 ? 1 : frame < 372 ? 2 : 3;

  // Internal screen soft slide + crossfade + subtle blur
  const botsOpacity = 1 - toConsole;
  const botsX = -toConsole * 68;
  const botsBlur = toConsole * 8;

  const consoleOpacity = toConsole * (1 - toConfig);
  const consoleX = (1 - toConsole) * 68 - toConfig * 68;
  const consoleBlur = (1 - toConsole) * 8 + toConfig * 8;

  const configOpacity = toConfig;
  const configX = (1 - toConfig) * 68;
  const configBlur = (1 - toConfig) * 8;

  // ---- Beat 5: Calm Outro Lockup (1465–1800f) ----
  const outroLogo = spring({ fps, frame: Math.max(0, frame - 1475), config: SPRING_SMOOTH });
  const outroTitle = spring({ fps, frame: Math.max(0, frame - 1495), config: SPRING_SMOOTH });
  const outroTag = spring({ fps, frame: Math.max(0, frame - 1518), config: SPRING_SMOOTH });
  const outroCta = spring({ fps, frame: Math.max(0, frame - 1545), config: SPRING_SNAPPY });
  const outroSub = spring({ fps, frame: Math.max(0, frame - 1572), config: SPRING_SMOOTH });

  return (
    <AbsoluteFill
      style={{
        background: COLORS.bg,
        fontFamily: FONT_SANS,
        color: COLORS.t,
        overflow: "hidden",
      }}
    >
      {/* Calm copyright-free BGM + synced UI SFX */}
      <Audio src={staticFile("audio/soundtrack.wav")} />

      {/* Subtle drifting ambient tint */}
      <div
        style={{
          position: "absolute",
          inset: -200,
          background: `radial-gradient(620px 620px at ${540 + glowDriftX}px ${480 + glowDriftY}px, rgba(100,149,237,0.12), transparent 68%), radial-gradient(560px 560px at ${540 - glowDriftX}px ${1560 - glowDriftY}px, rgba(74,123,216,0.08), transparent 70%)`,
          pointerEvents: "none",
        }}
      />

      {/* Subtle dot grid texture */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: "radial-gradient(rgba(148,163,184,0.08) 1.5px, transparent 1.5px)",
          backgroundSize: "40px 40px",
          opacity: 0.65,
          pointerEvents: "none",
        }}
      />

      {/* ================= BEAT 1: HOOK ================= */}
      {frame < 240 && (
        <AbsoluteFill
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "0 76px",
            textAlign: "center",
            opacity: 1 - hookExit,
            transform: `translateY(${-hookExit * 68}px) scale(${1 - hookExit * 0.06})`,
            filter: `blur(${hookExit * 14}px)`,
          }}
        >
          <div
            style={{
              marginBottom: 42,
              opacity: interpolate(hookLogo, [0, 1], [0, 1]),
              transform: `scale(${0.7 + hookLogo * 0.3}) translateY(${(1 - hookLogo) * 28}px)`,
            }}
          >
            <SkellyLogo
              size={116}
              style={{
                borderRadius: 28,
                boxShadow: "0 20px 52px rgba(100, 149, 237, 0.35)",
              }}
            />
          </div>

          <h1
            style={{
              margin: 0,
              fontSize: 96,
              fontWeight: 800,
              lineHeight: 1.04,
              letterSpacing: -3.2,
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: "0 22px",
            }}
          >
            {hookWords.map((word, idx) => {
              const enter = spring({
                fps,
                frame: Math.max(0, frame - (18 + idx * 8)),
                config: SPRING_SMOOTH,
              });
              const isAccent = word === "sleep.";
              return (
                <span
                  key={word}
                  style={{
                    display: "inline-block",
                    color: isAccent ? COLORS.a : COLORS.t,
                    opacity: interpolate(enter, [0, 1], [0, 1]),
                    transform: `translateY(${(1 - enter) * 42}px)`,
                    filter: `blur(${(1 - enter) * 8}px)`,
                  }}
                >
                  {word}
                </span>
              );
            })}
          </h1>

          <p
            style={{
              margin: "36px 0 0",
              fontSize: 36,
              fontWeight: 500,
              color: COLORS.mu,
              letterSpacing: -0.6,
              opacity: interpolate(hookSub, [0, 1], [0, 1]),
              transform: `translateY(${(1 - hookSub) * 24}px)`,
            }}
          >
            AFK bone bots on your phone.
          </p>
        </AbsoluteFill>
      )}

      {/* ================= BEAT 2–4: PHONE APP TOUR ================= */}
      {frame >= 165 && frame < 1535 && (
        <AbsoluteFill
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "flex-start",
            paddingTop: 108,
          }}
        >
          {/* Animated Beat Caption Above Phone */}
          <div style={{ position: "relative", width: 920, height: 150, marginBottom: 42 }}>
            {SCREEN_CAP.map((cap) => {
              const inAnim = spring({
                fps,
                frame: Math.max(0, frame - cap.start),
                config: SPRING_SMOOTH,
              });
              const outAnim = interpolate(frame, [cap.end - 18, cap.end + 10], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: EASE_IN_OUT,
              });
              const visible = frame >= cap.start - 5 && frame <= cap.end + 14;
              if (!visible) return null;
              return (
                <div
                  key={cap.kicker}
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    textAlign: "center",
                    opacity: interpolate(inAnim, [0, 1], [0, 1]) * (1 - outAnim) * (1 - phoneExit),
                    transform: `translateY(${(1 - inAnim) * 28 - outAnim * 24}px)`,
                    filter: `blur(${outAnim * 6}px)`,
                  }}
                >
                  <span
                    style={{
                      fontSize: 20,
                      fontWeight: 700,
                      color: COLORS.a,
                      letterSpacing: 1.4,
                      textTransform: "uppercase",
                      marginBottom: 10,
                    }}
                  >
                    {cap.kicker}
                  </span>
                  <div
                    style={{
                      fontSize: 54,
                      fontWeight: 800,
                      letterSpacing: -1.6,
                      color: COLORS.t,
                      lineHeight: 1.08,
                    }}
                  >
                    {cap.title}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Phone Mockup Container */}
          <div
            style={{
              opacity: phoneOpacity,
              transform: `translateY(${phoneY}px) scale(${phoneScale})`,
              transformOrigin: "top center",
              filter: phoneBlur > 0.2 ? `blur(${phoneBlur}px)` : undefined,
              position: "relative",
            }}
          >
            <PhoneFrame
              activeTab={activeTab}
              tabProgress={tabProgress}
              activeBotsCount={activeBotsCount}
            >
              {/* Screen 1: Bots */}
              {botsOpacity > 0.01 && (
                <div
                  style={{
                    position: "absolute",
                    inset: "16px 18px 136px",
                    opacity: botsOpacity,
                    transform: `translateX(${botsX}px)`,
                    filter: botsBlur > 0.2 ? `blur(${botsBlur}px)` : undefined,
                  }}
                >
                  <BotsScreen frame={Math.max(0, frame - 205)} startTapAt={130} />
                </div>
              )}

              {/* Screen 2: Console */}
              {consoleOpacity > 0.01 && (
                <div
                  style={{
                    position: "absolute",
                    inset: "16px 18px 136px",
                    opacity: consoleOpacity,
                    transform: `translateX(${consoleX}px)`,
                    filter: consoleBlur > 0.2 ? `blur(${consoleBlur}px)` : undefined,
                  }}
                >
                  <ConsoleScreen frame={Math.max(0, frame - 635)} sendTapAt={198} />
                </div>
              )}

              {/* Screen 3: Config (fuller + taps Save & Apply) */}
              {configOpacity > 0.01 && (
                <div
                  style={{
                    position: "absolute",
                    inset: "16px 18px 136px",
                    opacity: configOpacity,
                    transform: `translateX(${configX}px)`,
                    filter: configBlur > 0.2 ? `blur(${configBlur}px)` : undefined,
                  }}
                >
                  <ConfigScreen frame={Math.max(0, frame - 1055)} saveTapAt={257} />
                </div>
              )}

              {/* Tap Ripples mapped inside phone screen viewport */}
              <TapRipple at={335} x={372} y={54} color={COLORS.ok} />
              <TapRipple at={629} x={190} y={1020} color={COLORS.a} />
              <TapRipple at={833} x={496} y={916} color={COLORS.a} />
              <TapRipple at={1049} x={294} y={1020} color={COLORS.a} />
              {/* Config toggles */}
              <TapRipple at={1152} x={488} y={88} color={COLORS.a} />
              <TapRipple at={1198} x={488} y={146} color={COLORS.a} />
              <TapRipple at={1244} x={488} y={204} color={COLORS.a} />
              {/* Save & Apply Config button */}
              <TapRipple at={1312} x={285} y={718} color={COLORS.ok} size={132} />
            </PhoneFrame>
          </div>
        </AbsoluteFill>
      )}

      {/* ================= BEAT 5: OUTRO LOCKUP + CTA ================= */}
      {frame >= 1465 && (
        <AbsoluteFill
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "0 76px",
            textAlign: "center",
          }}
        >
          <div
            style={{
              marginBottom: 42,
              opacity: interpolate(outroLogo, [0, 1], [0, 1]),
              transform: `scale(${0.72 + outroLogo * 0.28}) translateY(${(1 - outroLogo) * 30}px)`,
            }}
          >
            <SkellyLogo
              size={146}
              style={{
                borderRadius: 34,
                boxShadow: "0 24px 64px rgba(100, 149, 237, 0.38)",
              }}
            />
          </div>

          <h1
            style={{
              margin: 0,
              fontSize: 108,
              fontWeight: 800,
              letterSpacing: -3.6,
              color: COLORS.t,
              opacity: interpolate(outroTitle, [0, 1], [0, 1]),
              transform: `translateY(${(1 - outroTitle) * 34}px)`,
              filter: `blur(${(1 - outroTitle) * 8}px)`,
            }}
          >
            SkellyBot
          </h1>

          <p
            style={{
              margin: "24px 0 42px",
              fontSize: 38,
              fontWeight: 500,
              color: COLORS.mu,
              letterSpacing: -0.6,
              opacity: interpolate(outroTag, [0, 1], [0, 1]),
              transform: `translateY(${(1 - outroTag) * 24}px)`,
            }}
          >
            AFK bone bots on your phone.
          </p>

          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 14,
              padding: "20px 36px",
              borderRadius: 99,
              background: COLORS.a,
              color: "#ffffff",
              fontSize: 28,
              fontWeight: 800,
              opacity: interpolate(outroCta, [0, 1], [0, 1]),
              transform: `scale(${0.86 + outroCta * 0.14})`,
              boxShadow: "0 14px 36px rgba(100, 149, 237, 0.32)",
            }}
          >
            <span>Link in bio or comments to download</span>
          </div>

          <div
            style={{
              marginTop: 26,
              fontSize: 24,
              fontWeight: 600,
              color: COLORS.mu,
              opacity: interpolate(outroSub, [0, 1], [0, 1]),
              transform: `translateY(${(1 - outroSub) * 16}px)`,
            }}
          >
            Android · 24/7 AFK
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
}
