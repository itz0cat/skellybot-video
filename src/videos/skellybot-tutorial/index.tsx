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
  width: 1080,
  height: 1920,
  fps: 60,
  durationInFrames: 3240, // 54.0s exact
};

interface StepCaption {
  num: string;
  start: number;
  end: number;
  title: string;
  sub: string;
}

const STEPS: StepCaption[] = [
  { num: "01", start: 235, end: 760, title: "Download the APK", sub: "skellybot.vercel.app/download" },
  { num: "02", start: 760, end: 1150, title: "Open the download", sub: "Tap the finished notification" },
  { num: "03", start: 1150, end: 1680, title: "Allow unknown apps", sub: "Turn on \"Allow from this source\"" },
  { num: "04", start: 1680, end: 2200, title: "Install & open", sub: "Tap Install, then Open" },
  { num: "05", start: 2200, end: 2890, title: "Claim 7-day trial", sub: "License → Free 7-Day Trial → Agree" },
];

export default function SkellyBotTutorial() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const glowX = Math.sin(frame * 0.01) * 80;
  const glowY = Math.cos(frame * 0.008) * 60;

  // ---------- INTRO (0–255f) ----------
  const introLogo = spring({ fps, frame: Math.max(0, frame - 6), config: SPRING_SMOOTH });
  const introTitle = spring({ fps, frame: Math.max(0, frame - 18), config: SPRING_SMOOTH });
  const introReq = spring({ fps, frame: Math.max(0, frame - 42), config: SPRING_SMOOTH });
  const introSub = spring({ fps, frame: Math.max(0, frame - 58), config: SPRING_SMOOTH });
  const introExit = interpolate(frame, [205, 258], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_IN_OUT,
  });

  // ---------- PHONE STAGE (215–2910f) ----------
  const phoneIn = spring({ fps, frame: Math.max(0, frame - 215), config: SPRING_GENTLE });
  const phoneOut = interpolate(frame, [2855, 2930], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_IN_OUT,
  });

  // Gentle camera zoom onto the active button inside the phone
  const zoomAt = (start: number, peakEnd: number, scale: number, ox: number, oy: number) => {
    const enter = spring({ fps, frame: Math.max(0, frame - start), config: SPRING_SMOOTH });
    const exit = interpolate(frame, [peakEnd - 22, peakEnd + 16], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: EASE_IN_OUT,
    });
    const amt = Math.max(0, enter * (1 - exit));
    return { amt, scale: 1 + amt * (scale - 1), tx: amt * ox, ty: amt * oy };
  };

  const z1 = zoomAt(415, 560, 1.24, 0, -40);     // Download APK
  const z2 = zoomAt(885, 1025, 1.22, 0, 180);    // Notification tap
  const z3 = zoomAt(1345, 1495, 1.26, -60, 95);  // Allow toggle
  const z4 = zoomAt(1775, 1900, 1.24, -70, -60); // Install button
  const z5 = zoomAt(2455, 2595, 1.24, -20, -20); // Free 7-Day Trial
  const z6 = zoomAt(2695, 2810, 1.24, 0, -90);   // Accept & Continue

  const camScale = 1 + (z1.scale - 1) + (z2.scale - 1) + (z3.scale - 1) + (z4.scale - 1) + (z5.scale - 1) + (z6.scale - 1);
  const camX = z1.tx + z2.tx + z3.tx + z4.tx + z5.tx + z6.tx;
  const camY = z1.ty + z2.ty + z3.ty + z4.ty + z5.ty + z6.ty;

  const phoneOpacity = interpolate(phoneIn, [0, 1], [0, 1]) * (1 - phoneOut);
  const phoneFloat = Math.sin(frame * 0.025) * 4;
  const phoneBaseScale = (0.88 + phoneIn * 0.12) * (1 - phoneOut * 0.1) * 1.14;
  const phoneY = (1 - phoneIn) * 120 - phoneOut * 48 + phoneFloat;

  // Screen visibility cross-slides
  const s1To2 = spring({ fps, frame: Math.max(0, frame - 755), config: SPRING_SMOOTH });
  const s2To3 = spring({ fps, frame: Math.max(0, frame - 1145), config: SPRING_SMOOTH });
  const s3To4 = spring({ fps, frame: Math.max(0, frame - 1675), config: SPRING_SMOOTH });
  const s4To5 = spring({ fps, frame: Math.max(0, frame - 2195), config: SPRING_SMOOTH });

  const dlProgress = interpolate(frame, [485, 690], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_OUT_EXPO,
  });
  const dlDone = frame >= 690;

  const allowOn = frame >= 1410;
  const allowKnob = spring({ fps, frame: Math.max(0, frame - 1410), config: SPRING_SNAPPY });

  const installStarted = frame >= 1835;
  const installPct = interpolate(frame, [1845, 2008], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_OUT_EXPO,
  });
  const installed = frame >= 2010;

  const inLicenseTab = frame >= 2345;
  const tosOpen = frame >= 2522 && frame < 2762;
  const tosAgreed = frame >= 2645;
  const tosAgreeKnob = spring({ fps, frame: Math.max(0, frame - 2645), config: SPRING_SNAPPY });
  const tosAnim = spring({ fps, frame: Math.max(0, frame - 2522), config: SPRING_SMOOTH });
  const trialActive = frame >= 2764;
  const trialCardAnim = spring({ fps, frame: Math.max(0, frame - 2764), config: SPRING_SNAPPY });

  // ---------- OUTRO (2890–3240f) ----------
  const outroLogo = spring({ fps, frame: Math.max(0, frame - 2895), config: SPRING_SMOOTH });
  const outroTitle = spring({ fps, frame: Math.max(0, frame - 2915), config: SPRING_SMOOTH });
  const outroLimit = spring({ fps, frame: Math.max(0, frame - 2940), config: SPRING_SMOOTH });
  const outroCta = spring({ fps, frame: Math.max(0, frame - 2965), config: SPRING_SNAPPY });

  return (
    <AbsoluteFill
      style={{
        background: COLORS.bg,
        fontFamily: FONT_SANS,
        color: COLORS.t,
        overflow: "hidden",
      }}
    >
      <Audio src={staticFile("audio/tutorial-soundtrack.wav")} />

      {/* Subtle ambient glow */}
      <div
        style={{
          position: "absolute",
          inset: -200,
          background: `radial-gradient(620px 620px at ${540 + glowX}px ${480 + glowY}px, rgba(100,149,237,0.12), transparent 68%), radial-gradient(560px 560px at ${540 - glowX}px ${1560 - glowY}px, rgba(74,123,216,0.08), transparent 70%)`,
          pointerEvents: "none",
        }}
      />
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

      {/* ================= INTRO ================= */}
      {frame < 270 && (
        <AbsoluteFill
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "0 76px",
            textAlign: "center",
            opacity: 1 - introExit,
            transform: `translateY(${-introExit * 54}px) scale(${1 - introExit * 0.05})`,
            filter: `blur(${introExit * 12}px)`,
          }}
        >
          <div
            style={{
              marginBottom: 38,
              opacity: interpolate(introLogo, [0, 1], [0, 1]),
              transform: `scale(${0.72 + introLogo * 0.28})`,
            }}
          >
            <SkellyLogo
              size={120}
              style={{ borderRadius: 28, boxShadow: "0 20px 52px rgba(100,149,237,0.35)" }}
            />
          </div>

          <h1
            style={{
              margin: 0,
              fontSize: 82,
              fontWeight: 800,
              lineHeight: 1.06,
              letterSpacing: -2.6,
              opacity: interpolate(introTitle, [0, 1], [0, 1]),
              transform: `translateY(${(1 - introTitle) * 32}px)`,
            }}
          >
            Install SkellyBot
            <br />
            <span style={{ color: COLORS.a }}>on Android</span>
          </h1>

          <div
            style={{
              marginTop: 28,
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              padding: "12px 24px",
              borderRadius: 99,
              background: COLORS.s,
              border: `1.5px solid ${COLORS.a}`,
              fontSize: 28,
              fontWeight: 700,
              color: COLORS.t,
              opacity: interpolate(introReq, [0, 1], [0, 1]),
              transform: `scale(${0.9 + introReq * 0.1})`,
            }}
          >
            arm64 phones, Android 8+
          </div>

          <p
            style={{
              margin: "24px 0 0",
              fontSize: 34,
              color: COLORS.mu,
              fontWeight: 500,
              opacity: interpolate(introSub, [0, 1], [0, 1]),
              transform: `translateY(${(1 - introSub) * 18}px)`,
            }}
          >
            + claim your free 7-day trial
          </p>
        </AbsoluteFill>
      )}

      {/* ================= PHONE TUTORIAL STAGE ================= */}
      {frame >= 210 && frame < 2945 && (
        <AbsoluteFill
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "flex-start",
            paddingTop: 96,
          }}
        >
          {/* Numbered Step Caption */}
          <div style={{ position: "relative", width: 940, height: 176, marginBottom: 32 }}>
            {STEPS.map((st) => {
              const inA = spring({ fps, frame: Math.max(0, frame - st.start), config: SPRING_SMOOTH });
              const outA = interpolate(frame, [st.end - 18, st.end + 10], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: EASE_IN_OUT,
              });
              if (frame < st.start - 5 || frame > st.end + 14) return null;
              return (
                <div
                  key={st.num}
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    textAlign: "center",
                    opacity: interpolate(inA, [0, 1], [0, 1]) * (1 - outA) * (1 - phoneOut),
                    transform: `translateY(${(1 - inA) * 26 - outA * 22}px)`,
                  }}
                >
                  <div
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 10,
                      padding: "6px 18px",
                      borderRadius: 99,
                      background: "rgba(100,149,237,0.16)",
                      border: `1.5px solid ${COLORS.a}`,
                      fontSize: 22,
                      fontWeight: 800,
                      color: COLORS.a,
                      fontFamily: FONT_MONO,
                      marginBottom: 12,
                    }}
                  >
                    STEP {st.num} / 05
                  </div>
                  <div style={{ fontSize: 56, fontWeight: 800, letterSpacing: -1.6, lineHeight: 1.06 }}>
                    {st.title}
                  </div>
                  <div style={{ fontSize: 28, color: COLORS.mu, marginTop: 8, fontWeight: 500 }}>
                    {st.sub}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Phone Frame */}
          <div
            style={{
              opacity: phoneOpacity,
              transform: `translateY(${phoneY}px) scale(${phoneBaseScale})`,
              transformOrigin: "top center",
              position: "relative",
            }}
          >
            <div
              style={{
                width: 600,
                height: 1210,
                borderRadius: 56,
                padding: 14,
                background: "linear-gradient(155deg, #273759 0%, #141d32 45%, #0e1526 100%)",
                boxShadow:
                  "0 44px 110px rgba(0,0,0,0.65), 0 0 0 1px rgba(100,149,237,0.28), inset 0 1px 0 rgba(255,255,255,0.12)",
                position: "relative",
              }}
            >
              {/* Screen viewport with camera zoom on buttons */}
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  borderRadius: 44,
                  background: COLORS.bg,
                  overflow: "hidden",
                  position: "relative",
                  border: "1px solid rgba(37,52,86,0.7)",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    transform: `translate(${camX}px, ${camY}px) scale(${camScale})`,
                    transformOrigin: "center center",
                  }}
                >
                  {/* Status Bar */}
                  <div
                    style={{
                      height: 48,
                      padding: "0 26px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      fontSize: 15,
                      fontWeight: 600,
                      background: "rgba(12,18,32,0.96)",
                      borderBottom: `1px solid ${COLORS.line2}`,
                      position: "relative",
                      zIndex: 10,
                    }}
                  >
                    <span>09:41</span>
                    <div
                      style={{
                        position: "absolute",
                        left: "50%",
                        top: 12,
                        width: 22,
                        height: 22,
                        borderRadius: "50%",
                        background: "#05080f",
                        transform: "translateX(-50%)",
                      }}
                    />
                    <span style={{ fontSize: 13, color: COLORS.ok, fontWeight: 700 }}>86%</span>
                  </div>

                  {/* STEP 1: BROWSER DOWNLOAD PAGE */}
                  {s1To2 < 0.99 && (
                    <div
                      style={{
                        position: "absolute",
                        inset: "48px 0 0",
                        padding: 20,
                        opacity: 1 - s1To2,
                        transform: `translateX(${-s1To2 * 60}px)`,
                        display: "flex",
                        flexDirection: "column",
                        gap: 16,
                      }}
                    >
                      {/* Address Bar */}
                      <div
                        style={{
                          background: COLORS.s,
                          border: `1.5px solid ${COLORS.line}`,
                          borderRadius: 99,
                          padding: "13px 20px",
                          fontSize: 16,
                          color: COLORS.t,
                          fontFamily: FONT_MONO,
                        }}
                      >
                        skellybot.vercel.app/download
                      </div>

                      {/* Download Card */}
                      <div
                        style={{
                          background: COLORS.s,
                          border: `2px solid ${COLORS.line}`,
                          borderRadius: 24,
                          padding: 24,
                          marginTop: 80,
                          display: "flex",
                          flexDirection: "column",
                          gap: 16,
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                          <SkellyLogo size={54} style={{ borderRadius: 14 }} />
                          <div>
                            <div style={{ fontSize: 24, fontWeight: 800 }}>Android 64-bit</div>
                            <div style={{ fontSize: 14.5, color: COLORS.mu, marginTop: 2 }}>
                              arm64-v8a · Android 8+ · ~174 MB
                            </div>
                          </div>
                        </div>

                        <div
                          style={{
                            fontFamily: FONT_MONO,
                            fontSize: 13.5,
                            color: COLORS.mu,
                            background: COLORS.bgDeep,
                            border: `1px solid ${COLORS.line}`,
                            borderRadius: 12,
                            padding: "10px 14px",
                          }}
                        >
                          SkellyBot-1.5.5-arm64-v8a.apk
                        </div>

                        <div
                          style={{
                            background: dlDone ? COLORS.okBtn : COLORS.a,
                            color: "#fff",
                            textAlign: "center",
                            fontSize: 19,
                            fontWeight: 800,
                            padding: "18px",
                            borderRadius: 16,
                            transform: `translateY(${frame >= 470 && frame <= 482 ? 3 : 0}px)`,
                            boxShadow: `0 5px 0 ${dlDone ? COLORS.okShadow : COLORS.aShadow}`,
                          }}
                        >
                          {dlDone ? "Download complete" : "Download APK"}
                        </div>

                        {frame >= 485 && (
                          <div>
                            <div
                              style={{
                                height: 10,
                                borderRadius: 99,
                                background: COLORS.bgDeep,
                                overflow: "hidden",
                                border: `1px solid ${COLORS.line}`,
                              }}
                            >
                              <div
                                style={{
                                  width: `${dlProgress}%`,
                                  height: "100%",
                                  background: dlDone ? COLORS.ok : COLORS.a,
                                }}
                              />
                            </div>
                            <div
                              style={{
                                fontSize: 13.5,
                                color: COLORS.mu,
                                marginTop: 8,
                                textAlign: "right",
                                fontFamily: FONT_MONO,
                              }}
                            >
                              {Math.round(dlProgress)}% · {((dlProgress / 100) * 174).toFixed(0)} / 174 MB
                            </div>
                          </div>
                        )}
                      </div>
                      <TapRipple at={470} x={286} y={536} color={COLORS.a} size={130} />
                    </div>
                  )}

                  {/* STEP 2: NOTIFICATION SHADE */}
                  {s1To2 > 0.01 && s2To3 < 0.99 && (
                    <div
                      style={{
                        position: "absolute",
                        inset: "48px 0 0",
                        padding: 20,
                        opacity: s1To2 * (1 - s2To3),
                        transform: `translateY(${(1 - s1To2) * -80}px) translateX(${-s2To3 * 60}px)`,
                        background: "linear-gradient(180deg, #0b1120 0%, #070b14 100%)",
                      }}
                    >
                      <div style={{ fontSize: 15, color: COLORS.mu, fontWeight: 600, marginBottom: 14, paddingLeft: 6 }}>
                        Notifications
                      </div>
                      <div
                        style={{
                          background: COLORS.s,
                          border: `2px solid ${COLORS.a}`,
                          borderRadius: 22,
                          padding: 20,
                          display: "flex",
                          alignItems: "center",
                          gap: 16,
                          boxShadow: "0 14px 34px rgba(0,0,0,0.45)",
                          transform: `scale(${frame >= 960 && frame <= 974 ? 0.97 : 1})`,
                        }}
                      >
                        <SkellyLogo size={48} style={{ borderRadius: 12 }} />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 18, fontWeight: 800 }}>Download complete</div>
                          <div style={{ fontSize: 14, color: COLORS.mu, fontFamily: FONT_MONO, marginTop: 3 }}>
                            SkellyBot-1.5.5-arm64-v8a.apk
                          </div>
                          <div style={{ fontSize: 13.5, color: COLORS.a, fontWeight: 700, marginTop: 6 }}>
                            Tap to install
                          </div>
                        </div>
                      </div>
                      <TapRipple at={960} x={286} y={136} color={COLORS.a} size={130} />
                    </div>
                  )}

                  {/* STEP 3: ALLOW FROM THIS SOURCE */}
                  {s2To3 > 0.01 && s3To4 < 0.99 && (
                    <div
                      style={{
                        position: "absolute",
                        inset: "48px 0 0",
                        padding: 22,
                        opacity: s2To3 * (1 - s3To4),
                        transform: `translateX(${(1 - s2To3) * 60 - s3To4 * 60}px)`,
                      }}
                    >
                      <div style={{ fontSize: 14, color: COLORS.a, fontWeight: 700, marginBottom: 8 }}>
                        Settings → Install unknown apps
                      </div>
                      <div style={{ fontSize: 28, fontWeight: 800, marginBottom: 24 }}>
                        Browser
                      </div>

                      <div
                        style={{
                          background: COLORS.s,
                          border: `2px solid ${allowOn ? COLORS.a : COLORS.line}`,
                          borderRadius: 22,
                          padding: "22px 20px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 14,
                        }}
                      >
                        <div>
                          <div style={{ fontSize: 19, fontWeight: 700 }}>Allow from this source</div>
                          <div style={{ fontSize: 13.5, color: COLORS.mu, marginTop: 4 }}>
                            Enable once to install the APK
                          </div>
                        </div>
                        <div
                          style={{
                            width: 66,
                            height: 36,
                            borderRadius: 99,
                            background: allowOn ? COLORS.a : "#1d2942",
                            border: `1.5px solid ${allowOn ? COLORS.a : COLORS.line}`,
                            position: "relative",
                            flex: "none",
                          }}
                        >
                          <div
                            style={{
                              width: 28,
                              height: 28,
                              borderRadius: "50%",
                              background: "#fff",
                              position: "absolute",
                              top: 2.5,
                              left: 3,
                              transform: `translateX(${(allowOn ? allowKnob : 0) * 28}px)`,
                            }}
                          />
                        </div>
                      </div>

                      <div
                        style={{
                          marginTop: 22,
                          padding: "16px 18px",
                          borderRadius: 16,
                          background: COLORS.bgDeep,
                          border: `1px solid ${COLORS.line}`,
                          fontSize: 14.5,
                          color: COLORS.mu,
                          lineHeight: 1.55,
                        }}
                      >
                        Android blocks browser APK installs until you allow it once.
                      </div>
                      <TapRipple at={1410} x={480} y={180} color={COLORS.a} size={115} />
                    </div>
                  )}

                  {/* STEP 4: INSTALL & OPEN */}
                  {s3To4 > 0.01 && s4To5 < 0.99 && (
                    <div
                      style={{
                        position: "absolute",
                        inset: "48px 0 0",
                        padding: 24,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        opacity: s3To4 * (1 - s4To5),
                        transform: `translateX(${(1 - s3To4) * 60 - s4To5 * 60}px)`,
                      }}
                    >
                      <div
                        style={{
                          width: "100%",
                          background: COLORS.s,
                          border: `2px solid ${COLORS.line}`,
                          borderRadius: 26,
                          padding: 28,
                          display: "flex",
                          flexDirection: "column",
                          gap: 18,
                          boxShadow: "0 20px 50px rgba(0,0,0,0.45)",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                          <SkellyLogo size={60} style={{ borderRadius: 16 }} />
                          <div>
                            <div style={{ fontSize: 25, fontWeight: 800 }}>SkellyBot</div>
                            <div style={{ fontSize: 15, color: COLORS.mu, marginTop: 2 }}>
                              {installed
                                ? "App installed."
                                : installStarted
                                  ? "Installing..."
                                  : "Do you want to install this app?"}
                            </div>
                          </div>
                        </div>

                        {installStarted && !installed && (
                          <div
                            style={{
                              height: 10,
                              borderRadius: 99,
                              background: COLORS.bgDeep,
                              overflow: "hidden",
                            }}
                          >
                            <div
                              style={{
                                width: `${installPct}%`,
                                height: "100%",
                                background: COLORS.a,
                              }}
                            />
                          </div>
                        )}

                        <div style={{ display: "flex", justifyContent: "flex-end", gap: 12, marginTop: 8 }}>
                          <div
                            style={{
                              padding: "14px 22px",
                              borderRadius: 14,
                              background: COLORS.s2,
                              border: `1px solid ${COLORS.line}`,
                              fontSize: 17,
                              fontWeight: 700,
                              color: COLORS.mu,
                            }}
                          >
                            {installed ? "Done" : "Cancel"}
                          </div>
                          <div
                            style={{
                              padding: "14px 28px",
                              borderRadius: 14,
                              background: installed ? COLORS.okBtn : COLORS.a,
                              color: "#fff",
                              fontSize: 17,
                              fontWeight: 800,
                              boxShadow: `0 4px 0 ${installed ? COLORS.okShadow : COLORS.aShadow}`,
                            }}
                          >
                            {installed ? "Open" : "Install"}
                          </div>
                        </div>
                      </div>
                      <TapRipple at={1830} x={450} y={660} color={COLORS.a} size={125} />
                      <TapRipple at={2100} x={450} y={655} color={COLORS.ok} size={125} />
                    </div>
                  )}

                  {/* STEP 5: IN-APP LICENSE -> FREE 7-DAY TRIAL -> TOS MODAL */}
                  {s4To5 > 0.01 && (
                    <div
                      style={{
                        position: "absolute",
                        inset: "48px 0 0",
                        opacity: s4To5,
                        transform: `translateX(${(1 - s4To5) * 60}px)`,
                        display: "flex",
                        flexDirection: "column",
                      }}
                    >
                      {/* Mobile Topbar */}
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          padding: "12px 20px",
                          borderBottom: `1px solid ${COLORS.line}`,
                          background: "rgba(12,18,32,0.96)",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                          <SkellyLogo size={40} style={{ borderRadius: 11 }} />
                          <div>
                            <div style={{ fontSize: 19, fontWeight: 800 }}>SkellyBot</div>
                            <div style={{ fontSize: 12.5, color: COLORS.a, fontWeight: 600 }}>CatCore · Mobile</div>
                          </div>
                        </div>
                        <span
                          style={{
                            fontSize: 12.5,
                            fontWeight: 700,
                            padding: "6px 12px",
                            borderRadius: 99,
                            background: trialActive ? "rgba(16,185,129,0.16)" : "rgba(239,68,68,0.14)",
                            border: `1px solid ${trialActive ? "rgba(16,185,129,0.45)" : "rgba(239,68,68,0.4)"}`,
                            color: trialActive ? COLORS.ok : "#fca5a5",
                          }}
                        >
                          {trialActive ? "Trial · 7d" : "Unlicensed"}
                        </span>
                      </div>

                      {/* Body */}
                      <div style={{ flex: 1, padding: 20, position: "relative" }}>
                        {!inLicenseTab ? (
                          <div
                            style={{
                              background: COLORS.s,
                              border: `2px solid ${COLORS.line}`,
                              borderRadius: 22,
                              padding: 22,
                              color: COLORS.mu,
                              fontSize: 16,
                            }}
                          >
                            Tap <strong style={{ color: COLORS.t }}>License</strong> below to start your trial.
                          </div>
                        ) : (
                          <div
                            style={{
                              background: COLORS.s,
                              border: `2px solid ${trialActive ? COLORS.ok : COLORS.line}`,
                              borderRadius: 24,
                              padding: 22,
                              display: "flex",
                              flexDirection: "column",
                              gap: 16,
                            }}
                          >
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                              <div style={{ fontSize: 22, fontWeight: 800 }}>CatCore License</div>
                              <span
                                style={{
                                  fontSize: 12.5,
                                  fontWeight: 700,
                                  padding: "5px 12px",
                                  borderRadius: 99,
                                  background: trialActive ? "rgba(16,185,129,0.16)" : "rgba(239,68,68,0.14)",
                                  color: trialActive ? COLORS.ok : "#fca5a5",
                                }}
                              >
                                {trialActive ? "Active · Trial" : "Inactive"}
                              </span>
                            </div>

                            <div
                              style={{
                                background: COLORS.bgDeep,
                                border: `1px solid ${COLORS.line}`,
                                borderRadius: 14,
                                padding: "14px 16px",
                                fontFamily: FONT_MONO,
                                fontSize: 14.5,
                                color: trialActive ? COLORS.ok : COLORS.mu,
                              }}
                            >
                              {trialActive
                                ? "7-day free trial active · up to 3 bots"
                                : "Key: ••••-••••-••••-••••"}
                            </div>

                            <div style={{ display: "flex", gap: 10 }}>
                              <div
                                style={{
                                  flex: 1,
                                  textAlign: "center",
                                  background: COLORS.a,
                                  color: "#fff",
                                  fontWeight: 700,
                                  fontSize: 15,
                                  padding: "14px 10px",
                                  borderRadius: 14,
                                }}
                              >
                                Activate Key
                              </div>
                              <div
                                style={{
                                  flex: 1.2,
                                  textAlign: "center",
                                  background: COLORS.okBtn,
                                  color: "#fff",
                                  fontWeight: 800,
                                  fontSize: 15,
                                  padding: "14px 10px",
                                  borderRadius: 14,
                                  boxShadow: `0 4px 0 ${COLORS.okShadow}`,
                                }}
                              >
                                Free 7-Day Trial
                              </div>
                            </div>

                            {trialActive && (
                              <div
                                style={{
                                  padding: "14px 16px",
                                  borderRadius: 14,
                                  background: "rgba(16,185,129,0.12)",
                                  border: "1px solid rgba(16,185,129,0.4)",
                                  color: "#a7f3d0",
                                  fontSize: 15,
                                  fontWeight: 700,
                                  transform: `scale(${0.92 + trialCardAnim * 0.08})`,
                                }}
                              >
                                Trial activated! Head to Bots to start farming.
                              </div>
                            )}
                          </div>
                        )}

                        {/* Terms & Privacy Modal */}
                        {tosOpen && (
                          <div
                            style={{
                              position: "absolute",
                              inset: 0,
                              background: "rgba(5,8,16,0.72)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              padding: 20,
                              zIndex: 25,
                            }}
                          >
                            <div
                              style={{
                                width: "100%",
                                background: COLORS.s,
                                border: `2px solid ${COLORS.a}`,
                                borderRadius: 24,
                                padding: 24,
                                transform: `scale(${0.9 + tosAnim * 0.1}) translateY(${(1 - tosAnim) * 24}px)`,
                                opacity: interpolate(tosAnim, [0, 1], [0, 1]),
                                display: "flex",
                                flexDirection: "column",
                                gap: 16,
                              }}
                            >
                              <div style={{ fontSize: 22, fontWeight: 800 }}>Terms &amp; Privacy</div>
                              <div style={{ fontSize: 14.5, color: COLORS.mu, lineHeight: 1.55 }}>
                                By continuing, you agree to the Terms of Service and Privacy Policy.
                              </div>
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "space-between",
                                  padding: "12px 0",
                                  borderTop: `1px solid ${COLORS.line}`,
                                  borderBottom: `1px solid ${COLORS.line}`,
                                }}
                              >
                                <span style={{ fontSize: 15, fontWeight: 600 }}>I agree to Terms &amp; Privacy</span>
                                <div
                                  style={{
                                    width: 54,
                                    height: 30,
                                    borderRadius: 99,
                                    background: tosAgreed ? COLORS.a : "#1d2942",
                                    position: "relative",
                                  }}
                                >
                                  <div
                                    style={{
                                      width: 22,
                                      height: 22,
                                      borderRadius: "50%",
                                      background: "#fff",
                                      position: "absolute",
                                      top: 4,
                                      left: 4,
                                      transform: `translateX(${(tosAgreed ? tosAgreeKnob : 0) * 24}px)`,
                                    }}
                                  />
                                </div>
                              </div>
                              <div
                                style={{
                                  background: tosAgreed ? COLORS.a : "#22304c",
                                  color: "#fff",
                                  textAlign: "center",
                                  fontSize: 16,
                                  fontWeight: 800,
                                  padding: "14px",
                                  borderRadius: 14,
                                }}
                              >
                                Accept &amp; Continue
                              </div>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Bottom Pill Nav */}
                      <div
                        style={{
                          margin: "0 16px 26px",
                          padding: 8,
                          borderRadius: 22,
                          background: COLORS.rail,
                          border: `2px solid ${COLORS.line}`,
                          display: "grid",
                          gridTemplateColumns: "repeat(5, 1fr)",
                        }}
                      >
                        {["Bots", "Console", "Config", "Tools", "License"].map((label) => {
                          const active = (label === "License" && inLicenseTab) || (label === "Bots" && !inLicenseTab);
                          return (
                            <div
                              key={label}
                              style={{
                                padding: "11px 4px",
                                borderRadius: 15,
                                textAlign: "center",
                                fontSize: 12.5,
                                fontWeight: active ? 700 : 600,
                                background: active ? COLORS.a : "transparent",
                                color: active ? "#fff" : COLORS.mu,
                              }}
                            >
                              {label}
                            </div>
                          );
                        })}
                      </div>

                      <TapRipple at={2340} x={500} y={1075} color={COLORS.a} size={110} />
                      <TapRipple at={2515} x={392} y={288} color={COLORS.ok} size={125} />
                      <TapRipple at={2645} x={478} y={482} color={COLORS.a} size={105} />
                      <TapRipple at={2755} x={286} y={562} color={COLORS.a} size={125} />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* ================= OUTRO ================= */}
      {frame >= 2885 && (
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
              marginBottom: 38,
              opacity: interpolate(outroLogo, [0, 1], [0, 1]),
              transform: `scale(${0.72 + outroLogo * 0.28})`,
            }}
          >
            <SkellyLogo
              size={140}
              style={{ borderRadius: 32, boxShadow: "0 24px 64px rgba(100,149,237,0.38)" }}
            />
          </div>

          <h1
            style={{
              margin: 0,
              fontSize: 96,
              fontWeight: 800,
              letterSpacing: -3,
              opacity: interpolate(outroTitle, [0, 1], [0, 1]),
              transform: `translateY(${(1 - outroTitle) * 28}px)`,
            }}
          >
            SkellyBot
          </h1>

          <p
            style={{
              margin: "22px 0 42px",
              fontSize: 36,
              fontWeight: 600,
              color: COLORS.mu,
              opacity: interpolate(outroLimit, [0, 1], [0, 1]),
              transform: `translateY(${(1 - outroLimit) * 20}px)`,
            }}
          >
            1 trial per device and network
          </p>

          <div
            style={{
              padding: "20px 36px",
              borderRadius: 99,
              background: COLORS.a,
              color: "#fff",
              fontSize: 30,
              fontWeight: 800,
              fontFamily: FONT_MONO,
              opacity: interpolate(outroCta, [0, 1], [0, 1]),
              transform: `scale(${0.88 + outroCta * 0.12})`,
              boxShadow: "0 14px 36px rgba(100,149,237,0.32)",
            }}
          >
            skellybot.vercel.app/download
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
}
