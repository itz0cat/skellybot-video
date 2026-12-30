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
import { DesktopFrame, DesktopTab } from "../../components/DesktopFrame";
import { SkellyLogo } from "../../components/SkellyLogo";
import { TapRipple } from "../../components/TapRipple";
import {
  COLORS,
  EASE_IN_OUT,
  EASE_OUT_EXPO,
  FONT_MONO,
  FONT_SANS,
  SPRING_GENTLE,
  SPRING_SMOOTH,
  SPRING_SNAPPY,
} from "../../theme";

loadInter("normal", { weights: ["400", "500", "600", "700", "800"] });
loadJetBrains("normal", { weights: ["400", "500", "600", "700"] });

export const meta = {
  width: 1920,
  height: 1080,
  fps: 60,
  durationInFrames: 1800, // 30.0s exact
};

const FAKE_BOTS = [
  { name: "BoneRunner", server: "Survival SMP", bones: 2304, uptime: "06h 14m", phase: "Auto Bone Macro" },
  { name: "NightFarmer", server: "Survival SMP", bones: 1856, uptime: "05h 42m", phase: "Auto Order Macro" },
  { name: "SkyMiner", server: "Survival SMP", bones: 1472, uptime: "04h 11m", phase: "Spawner Loop" },
  { name: "VaultGuard", server: "Survival SMP", bones: 1152, uptime: "03h 08m", phase: "Auto Bone Macro" },
];

const LOG_LINES = [
  { time: "09:41:02", tag: "NET", text: "Connected to Survival SMP (ping 42ms)", color: COLORS.ok, delay: 14 },
  { time: "09:41:04", tag: "BOT", text: "Auto Bone Macro enabled (1500ms delay)", color: COLORS.a, delay: 38 },
  { time: "09:41:08", tag: "SHOP", text: "Buying 36x Bone stacks from bulk menu...", color: COLORS.t, delay: 68 },
  { time: "09:41:13", tag: "DROP", text: "Dropped 2,304 bones (36 stacks complete)", color: COLORS.ok, delay: 102 },
  { time: "09:41:18", tag: "SAFE", text: "Auto-reconnect watchdog armed · 0 kicks", color: COLORS.a, delay: 136 },
  { time: "09:41:24", tag: "CMD", text: "> -bal", color: COLORS.gold, delay: 204 },
  { time: "09:41:25", tag: "BAL", text: "Balance: $48.2M (+12.4M this session)", color: COLORS.ok, delay: 226 },
  { time: "09:41:30", tag: "LOOP", text: "Cycle #14 queued · all 4 bots synchronized", color: COLORS.mu, delay: 256 },
];

const MINI_LOGS = [
  { tag: "NET", text: "4 bots connected", color: COLORS.ok },
  { tag: "DROP", text: "2,304 bones dropped", color: COLORS.a },
  { tag: "BAL", text: "+12.4M this session", color: COLORS.ok },
  { tag: "SAFE", text: "Watchdog active", color: COLORS.mu },
];

export default function SkellyBotDesktop() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const glowX = Math.sin(frame * 0.011) * 110;
  const glowY = Math.cos(frame * 0.008) * 70;

  // Beat 1: Hook (0–230f)
  const hookLogo = spring({ fps, frame: Math.max(0, frame - 6), config: SPRING_SMOOTH });
  const hookWords = ["Bones", "stack", "while", "you", "sleep."];
  const hookSub = spring({ fps, frame: Math.max(0, frame - 64), config: SPRING_SMOOTH });
  const hookExit = interpolate(frame, [165, 226], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_IN_OUT,
  });

  // Beat 2–4: Desktop Window (168–1500f)
  const winEnter = spring({ fps, frame: Math.max(0, frame - 168), config: SPRING_GENTLE });
  const winExit = interpolate(frame, [1435, 1522], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_IN_OUT,
  });
  const winOpacity = interpolate(winEnter, [0, 1], [0, 1]) * (1 - winExit);
  const winScale = (0.9 + winEnter * 0.1) * (1 - winExit * 0.08);
  const winY = (1 - winEnter) * 70 - winExit * 34;
  const winBlur = winExit * 16;

  // Tab switch spring progress (0 -> 1 -> 2)
  const toConsole = spring({ fps, frame: Math.max(0, frame - 635), config: SPRING_SMOOTH });
  const toConfig = spring({ fps, frame: Math.max(0, frame - 1055), config: SPRING_SMOOTH });
  const tabProgress = toConsole + toConfig;
  const activeTab: DesktopTab = frame < 640 ? "bots" : frame < 1060 ? "console" : "config";

  const activeBotsCount = frame < 340 ? 0 : frame < 352 ? 1 : frame < 364 ? 2 : frame < 376 ? 3 : 4;
  const startPressed = frame >= 330 && frame <= 342;

  // Internal screen transitions
  const botsOpacity = 1 - toConsole;
  const botsX = -toConsole * 54;
  const consoleOpacity = toConsole * (1 - toConfig);
  const consoleX = (1 - toConsole) * 54 - toConfig * 54;
  const configOpacity = toConfig;
  const configX = (1 - toConfig) * 54;

  // Screen-specific frames
  const botsF = Math.max(0, frame - 200);
  const consoleF = Math.max(0, frame - 635);
  const configF = Math.max(0, frame - 1055);
  const saveTapLocal = 257; // global 1312
  const saved = configF >= saveTapLocal + 6;
  const toastAnim = spring({
    fps,
    frame: Math.max(0, configF - (saveTapLocal + 6)),
    config: SPRING_SNAPPY,
  });

  // Console typing
  const typedLen = Math.floor(
    interpolate(consoleF, [158, 194], [0, 4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
  );
  const cmdText = "-bal".slice(0, typedLen);
  const sendPressed = consoleF >= 203 && consoleF <= 215;

  // Beat 5: Outro (1465–1800f)
  const outroLogo = spring({ fps, frame: Math.max(0, frame - 1475), config: SPRING_SMOOTH });
  const outroTitle = spring({ fps, frame: Math.max(0, frame - 1495), config: SPRING_SMOOTH });
  const outroTag = spring({ fps, frame: Math.max(0, frame - 1518), config: SPRING_SMOOTH });
  const outroCta = spring({ fps, frame: Math.max(0, frame - 1545), config: SPRING_SNAPPY });

  return (
    <AbsoluteFill
      style={{
        background: COLORS.bg,
        fontFamily: FONT_SANS,
        color: COLORS.t,
        overflow: "hidden",
      }}
    >
      <Audio src={staticFile("audio/desktop-soundtrack.wav")} />

      {/* Subtle ambient glow drift */}
      <div
        style={{
          position: "absolute",
          inset: -200,
          background: `radial-gradient(760px 560px at ${960 + glowX}px ${440 + glowY}px, rgba(100,149,237,0.11), transparent 68%), radial-gradient(640px 460px at ${960 - glowX}px ${860 - glowY}px, rgba(74,123,216,0.08), transparent 70%)`,
          pointerEvents: "none",
        }}
      />

      {/* Subtle dot grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: "radial-gradient(rgba(148,163,184,0.07) 1.4px, transparent 1.4px)",
          backgroundSize: "42px 42px",
          opacity: 0.65,
          pointerEvents: "none",
        }}
      />

      {/* BEAT 1: HOOK */}
      {frame < 240 && (
        <AbsoluteFill
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            opacity: 1 - hookExit,
            transform: `translateY(${-hookExit * 44}px) scale(${1 - hookExit * 0.05})`,
            filter: `blur(${hookExit * 12}px)`,
          }}
        >
          <div
            style={{
              marginBottom: 34,
              opacity: interpolate(hookLogo, [0, 1], [0, 1]),
              transform: `scale(${0.72 + hookLogo * 0.28})`,
            }}
          >
            <SkellyLogo
              size={104}
              style={{ borderRadius: 26, boxShadow: "0 18px 48px rgba(100,149,237,0.34)" }}
            />
          </div>
          <h1
            style={{
              margin: 0,
              fontSize: 96,
              fontWeight: 800,
              letterSpacing: -3.2,
              lineHeight: 1.06,
              display: "flex",
              gap: 22,
            }}
          >
            {hookWords.map((word, idx) => {
              const e = spring({
                fps,
                frame: Math.max(0, frame - (16 + idx * 8)),
                config: SPRING_SMOOTH,
              });
              return (
                <span
                  key={word}
                  style={{
                    color: word === "sleep." ? COLORS.a : COLORS.t,
                    opacity: interpolate(e, [0, 1], [0, 1]),
                    transform: `translateY(${(1 - e) * 34}px)`,
                    filter: `blur(${(1 - e) * 6}px)`,
                  }}
                >
                  {word}
                </span>
              );
            })}
          </h1>
          <p
            style={{
              margin: "24px 0 0",
              fontSize: 32,
              fontWeight: 500,
              color: COLORS.mu,
              opacity: interpolate(hookSub, [0, 1], [0, 1]),
              transform: `translateY(${(1 - hookSub) * 18}px)`,
            }}
          >
            AFK bone bots on your desktop.
          </p>
        </AbsoluteFill>
      )}

      {/* BEAT 2–4: DESKTOP WINDOW */}
      {frame >= 165 && frame < 1530 && (
        <AbsoluteFill
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: winOpacity,
            transform: `translateY(${winY}px) scale(${winScale})`,
            filter: winBlur > 0.2 ? `blur(${winBlur}px)` : undefined,
          }}
        >
          <div style={{ position: "relative" }}>
            <DesktopFrame
              activeTab={activeTab}
              tabProgress={tabProgress}
              activeBotsCount={activeBotsCount}
              startPressed={startPressed}
            >
              {/* SCREEN 1: BOTS GRID + DOCKED MINI CONSOLE */}
              {botsOpacity > 0.01 && (
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    opacity: botsOpacity,
                    transform: `translateX(${botsX}px)`,
                  }}
                >
                  {/* 2x2 Bot Cards Grid */}
                  <div
                    style={{
                      flex: 1,
                      padding: 24,
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gridAutoRows: "min-content",
                      gap: 16,
                      alignContent: "start",
                    }}
                  >
                    {FAKE_BOTS.map((bot, idx) => {
                      const enter = spring({
                        fps,
                        frame: Math.max(0, botsF - (12 + idx * 10)),
                        config: SPRING_SMOOTH,
                      });
                      const startDelay = 135 + idx * 12;
                      const started = botsF >= startDelay;
                      const boneCount = started
                        ? Math.round(
                            interpolate(botsF - startDelay, [0, 140], [0, bot.bones], {
                              extrapolateLeft: "clamp",
                              extrapolateRight: "clamp",
                              easing: EASE_OUT_EXPO,
                            })
                          )
                        : 0;
                      const pulse = started ? 0.5 + 0.5 * Math.sin((botsF - startDelay) * 0.14) : 0;

                      return (
                        <div
                          key={bot.name}
                          style={{
                            background: COLORS.s,
                            border: `1.5px solid ${idx === 0 && started ? COLORS.a : COLORS.line}`,
                            borderRadius: 16,
                            padding: 20,
                            opacity: interpolate(enter, [0, 1], [0, 1]),
                            transform: `translateY(${(1 - enter) * 24}px)`,
                          }}
                        >
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
                              <div
                                style={{
                                  width: 12,
                                  height: 12,
                                  borderRadius: "50%",
                                  background: started ? COLORS.ok : "#475569",
                                  boxShadow: started
                                    ? `0 0 0 ${3 + pulse * 5}px rgba(16,185,129,${(1 - pulse) * 0.35})`
                                    : "none",
                                }}
                              />
                              <div>
                                <div style={{ fontSize: 18, fontWeight: 800 }}>{bot.name}</div>
                                <div style={{ fontSize: 12.5, color: COLORS.mu }}>
                                  {bot.server} · {started ? bot.phase : "Idle"}
                                </div>
                              </div>
                            </div>
                            <span
                              style={{
                                fontSize: 11.5,
                                fontWeight: 700,
                                padding: "4px 10px",
                                borderRadius: 99,
                                background: started ? "rgba(16,185,129,0.14)" : "rgba(148,163,184,0.12)",
                                color: started ? COLORS.ok : COLORS.mu,
                                border: `1px solid ${started ? "rgba(16,185,129,0.4)" : "rgba(148,163,184,0.22)"}`,
                              }}
                            >
                              {started ? "Running" : "Ready"}
                            </span>
                          </div>

                          <div
                            style={{
                              display: "grid",
                              gridTemplateColumns: "1fr 1fr 1fr",
                              gap: 10,
                              background: COLORS.bgDeep,
                              border: `1px solid ${COLORS.line2}`,
                              borderRadius: 12,
                              padding: "12px 14px",
                              marginTop: 14,
                            }}
                          >
                            <div>
                              <div style={{ fontSize: 11, color: COLORS.mu }}>Bones</div>
                              <div style={{ fontSize: 17, fontWeight: 800, fontFamily: FONT_MONO }}>
                                {boneCount.toLocaleString()}
                              </div>
                            </div>
                            <div>
                              <div style={{ fontSize: 11, color: COLORS.mu }}>Uptime</div>
                              <div style={{ fontSize: 17, fontWeight: 800, fontFamily: FONT_MONO }}>
                                {started ? bot.uptime : "00h 00m"}
                              </div>
                            </div>
                            <div>
                              <div style={{ fontSize: 11, color: COLORS.mu }}>Status</div>
                              <div style={{ fontSize: 15, fontWeight: 800, color: started ? COLORS.ok : COLORS.mu }}>
                                {started ? "24/7 OK" : "Standby"}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Docked Right Mini Console */}
                  <aside
                    style={{
                      width: 380,
                      borderLeft: `1px solid ${COLORS.line2}`,
                      background: "#0a1120",
                      padding: 20,
                      display: "flex",
                      flexDirection: "column",
                      gap: 14,
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div>
                        <div style={{ fontSize: 16, fontWeight: 800 }}>BoneRunner</div>
                        <div style={{ fontSize: 12, color: COLORS.mu }}>Live preview</div>
                      </div>
                      <span style={{ fontSize: 11.5, fontWeight: 700, color: COLORS.a }}>Open Full →</span>
                    </div>
                    <div
                      style={{
                        flex: 1,
                        background: COLORS.bgDeep,
                        border: `1px solid ${COLORS.line}`,
                        borderRadius: 12,
                        padding: 14,
                        display: "flex",
                        flexDirection: "column",
                        gap: 12,
                        fontFamily: FONT_MONO,
                        fontSize: 13,
                      }}
                    >
                      {MINI_LOGS.map((l, i) => {
                        const visible = botsF >= 150 + i * 24;
                        return (
                          <div
                            key={l.tag}
                            style={{
                              opacity: visible ? 1 : 0.25,
                              display: "flex",
                              gap: 8,
                              alignItems: "center",
                            }}
                          >
                            <span
                              style={{
                                fontSize: 10.5,
                                fontWeight: 700,
                                padding: "2px 6px",
                                borderRadius: 4,
                                background: "rgba(100,149,237,0.12)",
                                color: l.color,
                              }}
                            >
                              {l.tag}
                            </span>
                            <span style={{ color: COLORS.t }}>{l.text}</span>
                          </div>
                        );
                      })}
                    </div>
                  </aside>
                </div>
              )}

              {/* SCREEN 2: FULL WIDE CONSOLE */}
              {consoleOpacity > 0.01 && (
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    padding: 24,
                    display: "flex",
                    flexDirection: "column",
                    gap: 14,
                    opacity: consoleOpacity,
                    transform: `translateX(${consoleX}px)`,
                  }}
                >
                  <div style={{ display: "flex", gap: 10 }}>
                    {FAKE_BOTS.map((b, i) => (
                      <div
                        key={b.name}
                        style={{
                          padding: "8px 16px",
                          borderRadius: 10,
                          fontSize: 13.5,
                          fontWeight: 700,
                          background: i === 0 ? COLORS.a : COLORS.s,
                          color: i === 0 ? "#fff" : COLORS.mu,
                          border: `1px solid ${i === 0 ? COLORS.a : COLORS.line}`,
                        }}
                      >
                        {b.name}
                      </div>
                    ))}
                  </div>
                  <div
                    style={{
                      flex: 1,
                      background: COLORS.bgDeep,
                      border: `1px solid ${COLORS.line}`,
                      borderRadius: 16,
                      padding: 20,
                      fontFamily: FONT_MONO,
                      fontSize: 15,
                      display: "flex",
                      flexDirection: "column",
                      gap: 13,
                      overflow: "hidden",
                    }}
                  >
                    {LOG_LINES.map((line) => {
                      const e = spring({
                        fps,
                        frame: Math.max(0, consoleF - line.delay),
                        config: SPRING_SMOOTH,
                      });
                      if (consoleF < line.delay) return null;
                      return (
                        <div
                          key={line.time}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 12,
                            opacity: interpolate(e, [0, 1], [0, 1]),
                            transform: `translateY(${(1 - e) * 12}px)`,
                          }}
                        >
                          <span style={{ color: "#64748b", fontSize: 13.5 }}>{line.time}</span>
                          <span
                            style={{
                              fontSize: 11.5,
                              fontWeight: 700,
                              padding: "2px 7px",
                              borderRadius: 5,
                              background: "rgba(100,149,237,0.12)",
                              color: line.color,
                              minWidth: 52,
                              textAlign: "center",
                            }}
                          >
                            {line.tag}
                          </span>
                          <span style={{ color: line.color === COLORS.mu ? COLORS.mu : COLORS.t }}>
                            {line.text}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  <div style={{ display: "flex", gap: 12 }}>
                    <div
                      style={{
                        flex: 1,
                        background: COLORS.bgDeep,
                        border: `1.5px solid ${typedLen > 0 ? COLORS.a : COLORS.line}`,
                        borderRadius: 12,
                        padding: "13px 16px",
                        fontFamily: FONT_MONO,
                        fontSize: 15,
                        color: cmdText ? COLORS.t : "#64748b",
                      }}
                    >
                      {consoleF < 203 ? cmdText || "Send chat or -bal, -order on, -shop on..." : "Send chat or -bal, -order on, -shop on..."}
                    </div>
                    <div
                      style={{
                        padding: "13px 28px",
                        borderRadius: 12,
                        background: COLORS.a,
                        color: "#fff",
                        fontWeight: 700,
                        fontSize: 15,
                        transform: `translateY(${sendPressed ? 2 : 0}px)`,
                      }}
                    >
                      Send
                    </div>
                  </div>
                </div>
              )}

              {/* SCREEN 3: FULL 2-COLUMN CONFIG */}
              {configOpacity > 0.01 && (
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    padding: 24,
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 18,
                    opacity: configOpacity,
                    transform: `translateX(${configX}px)`,
                  }}
                >
                  {/* Left Column */}
                  <div
                    style={{
                      background: COLORS.s,
                      border: `1.5px solid ${COLORS.line}`,
                      borderRadius: 18,
                      padding: 24,
                    }}
                  >
                    <div style={{ fontSize: 19, fontWeight: 800, marginBottom: 10 }}>Startup Macros</div>
                    {[
                      { label: "Auto Order Macro (-order)", badge: "GOLD", flipAt: 97 },
                      { label: "Auto Bone Macro (-shop)", flipAt: 143 },
                      { label: "Auto Spawner Loop (-spawner)", flipAt: 189 },
                      { label: "Log In-Game Chat", initiallyOn: true, flipAt: -1 },
                      { label: "Overnight Retry Mode", initiallyOn: true, flipAt: -1 },
                      { label: "Quit on Spawner AFK", initiallyOn: false, flipAt: -1 },
                    ].map((row, idx) => {
                      const isOn = row.initiallyOn ? true : row.flipAt >= 0 && configF >= row.flipAt;
                      const pos =
                        row.flipAt < 0
                          ? row.initiallyOn
                            ? 1
                            : 0
                          : spring({ fps, frame: Math.max(0, configF - row.flipAt), config: SPRING_SNAPPY });
                      return (
                        <div
                          key={row.label}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            padding: "16px 0",
                            borderBottom: idx < 5 ? `1px solid ${COLORS.line2}` : "none",
                          }}
                        >
                          <div style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 15.5, fontWeight: 600 }}>
                            <span>{row.label}</span>
                            {row.badge && (
                              <span
                                style={{
                                  fontSize: 10.5,
                                  fontWeight: 800,
                                  padding: "2px 7px",
                                  borderRadius: 5,
                                  background: "rgba(245,158,11,0.16)",
                                  color: COLORS.gold,
                                }}
                              >
                                {row.badge}
                              </span>
                            )}
                          </div>
                          <div
                            style={{
                              width: 52,
                              height: 28,
                              borderRadius: 99,
                              background: isOn ? COLORS.a : "#1d2942",
                              border: `1.5px solid ${isOn ? COLORS.a : COLORS.line}`,
                              position: "relative",
                            }}
                          >
                            <div
                              style={{
                                width: 20,
                                height: 20,
                                borderRadius: "50%",
                                background: "#fff",
                                position: "absolute",
                                top: 2.5,
                                left: 3,
                                transform: `translateX(${(isOn ? pos : 0) * 22}px)`,
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Right Column */}
                  <div
                    style={{
                      background: COLORS.s,
                      border: `1.5px solid ${COLORS.line}`,
                      borderRadius: 18,
                      padding: 24,
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                    }}
                  >
                    <div>
                      <div style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 19, fontWeight: 800, marginBottom: 16 }}>
                        <span>Gold Controls &amp; Macro Delays</span>
                        <span
                          style={{
                            fontSize: 10.5,
                            fontWeight: 800,
                            padding: "2px 7px",
                            borderRadius: 5,
                            background: "rgba(245,158,11,0.16)",
                            color: COLORS.gold,
                          }}
                        >
                          GOLD
                        </span>
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                        {[
                          { label: "Action Delay (ms)", val: "1500" },
                          { label: "Reconnect Delay (ms)", val: "8000" },
                          { label: "Order Delay (ms)", val: "1500" },
                          { label: "Bone Delay (ms)", val: "1500" },
                          { label: "Spawner Delay (ms)", val: "1500" },
                          { label: "Watchdog Timeout (ms)", val: "15000" },
                        ].map((f) => (
                          <div key={f.label}>
                            <div style={{ fontSize: 12, color: COLORS.mu, fontWeight: 600, marginBottom: 6 }}>
                              {f.label}
                            </div>
                            <div
                              style={{
                                background: COLORS.bgDeep,
                                border: `1px solid ${COLORS.line}`,
                                borderRadius: 10,
                                padding: "12px 14px",
                                fontFamily: FONT_MONO,
                                fontSize: 15,
                                fontWeight: 600,
                              }}
                            >
                              {f.val}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div
                      style={{
                        background: saved ? COLORS.okBtn : COLORS.a,
                        color: "#fff",
                        textAlign: "center",
                        fontSize: 16,
                        fontWeight: 700,
                        padding: 15,
                        borderRadius: 12,
                        transform: `translateY(${configF >= saveTapLocal && configF <= saveTapLocal + 12 ? 2 : 0}px)`,
                      }}
                    >
                      {saved ? "Saved & Applied" : "Save & Apply Config"}
                    </div>
                  </div>

                  {/* Save Toast */}
                  {saved && (
                    <div
                      style={{
                        position: "absolute",
                        left: "50%",
                        bottom: 36,
                        transform: `translateX(-50%) translateY(${(1 - toastAnim) * 16}px)`,
                        opacity: interpolate(toastAnim, [0, 1], [0, 1]),
                        background: "#fff",
                        color: COLORS.bg,
                        fontWeight: 800,
                        fontSize: 15,
                        padding: "11px 26px",
                        borderRadius: 99,
                        boxShadow: "0 14px 32px rgba(0,0,0,0.45)",
                      }}
                    >
                      Config saved &amp; applied
                    </div>
                  )}
                </div>
              )}
            </DesktopFrame>

            {/* Click Ripples (desktop window coords) */}
            <TapRipple at={330} x={1354} y={82} color={COLORS.ok} size={96} />
            <TapRipple at={628} x={48} y={248} color={COLORS.a} size={90} />
            <TapRipple at={838} x={1440} y={806} color={COLORS.a} size={96} />
            <TapRipple at={1048} x={48} y={322} color={COLORS.a} size={90} />
            <TapRipple at={1152} x={734} y={230} color={COLORS.a} size={84} />
            <TapRipple at={1198} x={734} y={294} color={COLORS.a} size={84} />
            <TapRipple at={1244} x={734} y={356} color={COLORS.a} size={84} />
            <TapRipple at={1312} x={1148} y={784} color={COLORS.ok} size={118} />
          </div>
        </AbsoluteFill>
      )}

      {/* BEAT 5: OUTRO */}
      {frame >= 1465 && (
        <AbsoluteFill
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
          }}
        >
          <div
            style={{
              marginBottom: 34,
              opacity: interpolate(outroLogo, [0, 1], [0, 1]),
              transform: `scale(${0.72 + outroLogo * 0.28})`,
            }}
          >
            <SkellyLogo
              size={128}
              style={{ borderRadius: 30, boxShadow: "0 20px 56px rgba(100,149,237,0.36)" }}
            />
          </div>
          <h1
            style={{
              margin: 0,
              fontSize: 96,
              fontWeight: 800,
              letterSpacing: -3.4,
              opacity: interpolate(outroTitle, [0, 1], [0, 1]),
              transform: `translateY(${(1 - outroTitle) * 28}px)`,
            }}
          >
            SkellyBot
          </h1>
          <p
            style={{
              margin: "18px 0 36px",
              fontSize: 34,
              fontWeight: 500,
              color: COLORS.mu,
              opacity: interpolate(outroTag, [0, 1], [0, 1]),
              transform: `translateY(${(1 - outroTag) * 20}px)`,
            }}
          >
            AFK bone bots on your desktop.
          </p>
          <div
            style={{
              padding: "18px 34px",
              borderRadius: 99,
              background: COLORS.a,
              color: "#fff",
              fontSize: 25,
              fontWeight: 800,
              opacity: interpolate(outroCta, [0, 1], [0, 1]),
              transform: `scale(${0.88 + outroCta * 0.12})`,
              boxShadow: "0 14px 36px rgba(100,149,237,0.32)",
            }}
          >
            Link in bio or comments to download
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
}
