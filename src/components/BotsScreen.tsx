import React from "react";
import { interpolate, spring, useVideoConfig } from "remotion";
import { COLORS, EASE_OUT_EXPO, FONT_MONO, SPRING_SMOOTH, SPRING_SNAPPY } from "../theme";

interface BotProfile {
  name: string;
  server: string;
  bones: number;
  uptime: string;
  phase: string;
  macro: string;
}

const FAKE_BOTS: BotProfile[] = [
  {
    name: "BoneRunner",
    server: "Survival SMP",
    bones: 2304,
    uptime: "04h 18m",
    phase: "Auto Bone Macro",
    macro: "Dropping",
  },
  {
    name: "NightFarmer",
    server: "Survival SMP",
    bones: 1856,
    uptime: "03h 52m",
    phase: "Auto Order Macro",
    macro: "Filling",
  },
  {
    name: "SkyMiner",
    server: "Survival SMP",
    bones: 1472,
    uptime: "02h 41m",
    phase: "Spawner Loop",
    macro: "Online",
  },
];

interface BotsScreenProps {
  /** Frame relative to start of the Bots beat (inside PhoneFrame). */
  frame: number;
  /** Frame when the Start All tap occurs. */
  startTapAt: number;
}

export const BotsScreen: React.FC<BotsScreenProps> = ({ frame, startTapAt }) => {
  const { fps } = useVideoConfig();

  const barEnter = spring({ fps, frame: Math.max(0, frame - 8), config: SPRING_SMOOTH });
  const isPressed = frame >= startTapAt && frame <= startTapAt + 12;
  const pressShift = isPressed ? 3 : 0;
  const running = frame >= startTapAt + 4;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {/* Action Bar (matches .m-bots-bar) */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
          padding: 14,
          background: COLORS.s,
          border: `2px solid ${COLORS.line}`,
          borderRadius: 22,
          opacity: interpolate(barEnter, [0, 1], [0, 1]),
          transform: `translateY(${(1 - barEnter) * 26}px)`,
        }}
      >
        <div
          style={{
            background: COLORS.a,
            color: "#fff",
            fontWeight: 700,
            fontSize: 16,
            padding: "12px 18px",
            borderRadius: 14,
            boxShadow: `0 4px 0 ${COLORS.aShadow}`,
          }}
        >
          + Add Bot
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <div
            style={{
              background: COLORS.okBtn,
              color: "#fff",
              fontWeight: 700,
              fontSize: 15,
              padding: "12px 18px",
              borderRadius: 14,
              transform: `translateY(${pressShift}px)`,
              boxShadow: isPressed ? "0 0 0 transparent" : `0 4px 0 ${COLORS.okShadow}`,
            }}
          >
            Start All
          </div>
          <div
            style={{
              background: COLORS.badBtn,
              color: "#fff",
              fontWeight: 700,
              fontSize: 15,
              padding: "12px 16px",
              borderRadius: 14,
              boxShadow: `0 4px 0 ${COLORS.badShadow}`,
            }}
          >
            Stop All
          </div>
        </div>
      </div>

      {/* Bot Profile Cards (staggered entrance) */}
      {FAKE_BOTS.map((bot, idx) => {
        const cardDelay = 20 + idx * 14;
        const enter = spring({ fps, frame: Math.max(0, frame - cardDelay), config: SPRING_SMOOTH });
        const startDelay = startTapAt + 8 + idx * 12;
        const started = frame >= startDelay;
        const startAnim = spring({ fps, frame: Math.max(0, frame - startDelay), config: SPRING_SNAPPY });

        const boneCount = started
          ? Math.round(
              interpolate(frame - startDelay, [0, 140], [0, bot.bones], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: EASE_OUT_EXPO,
              })
            )
          : 0;

        const pulse = started ? 0.5 + 0.5 * Math.sin((frame - startDelay) * 0.14) : 0;

        return (
          <div
            key={bot.name}
            style={{
              background: COLORS.s,
              border: `2px solid ${idx === 0 && running ? COLORS.a : COLORS.line}`,
              borderRadius: 22,
              padding: 18,
              opacity: interpolate(enter, [0, 1], [0, 1]),
              transform: `translateY(${(1 - enter) * 32}px) scale(${0.96 + enter * 0.04})`,
              boxShadow:
                idx === 0 && running
                  ? `0 10px 28px rgba(100, 149, 237, ${0.22 * startAnim})`
                  : "none",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div
                  style={{
                    width: 13,
                    height: 13,
                    borderRadius: "50%",
                    background: started ? COLORS.ok : "#475569",
                    boxShadow: started
                      ? `0 0 0 ${4 + pulse * 6}px rgba(16, 185, 129, ${(1 - pulse) * 0.35})`
                      : "none",
                  }}
                />
                <div>
                  <div style={{ fontSize: 19, fontWeight: 800, color: COLORS.t, lineHeight: 1.15 }}>
                    {bot.name}
                  </div>
                  <div style={{ fontSize: 13, color: COLORS.mu, marginTop: 2 }}>
                    {bot.server} · {started ? bot.phase : "Idle"}
                  </div>
                </div>
              </div>
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  padding: "5px 11px",
                  borderRadius: 99,
                  background: started ? "rgba(16, 185, 129, 0.16)" : "rgba(148, 163, 184, 0.12)",
                  color: started ? COLORS.ok : COLORS.mu,
                  border: `1px solid ${started ? "rgba(16, 185, 129, 0.42)" : "rgba(148, 163, 184, 0.25)"}`,
                }}
              >
                {started ? bot.macro : "Standby"}
              </span>
            </div>

            {/* Stats Row */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr 1fr",
                gap: 10,
                background: COLORS.bgDeep,
                border: `1px solid ${COLORS.line2}`,
                borderRadius: 15,
                padding: "12px 14px",
                marginTop: 14,
              }}
            >
              <div>
                <div style={{ fontSize: 11, color: COLORS.mu, fontWeight: 600 }}>Bones</div>
                <div
                  style={{
                    fontSize: 18,
                    fontWeight: 800,
                    color: COLORS.t,
                    fontFamily: FONT_MONO,
                    fontVariantNumeric: "tabular-nums",
                    marginTop: 2,
                  }}
                >
                  {boneCount.toLocaleString()}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: COLORS.mu, fontWeight: 600 }}>Uptime</div>
                <div
                  style={{
                    fontSize: 18,
                    fontWeight: 800,
                    color: COLORS.t,
                    fontFamily: FONT_MONO,
                    marginTop: 2,
                  }}
                >
                  {started ? bot.uptime : "00h 00m"}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: COLORS.mu, fontWeight: 600 }}>Status</div>
                <div
                  style={{
                    fontSize: 16,
                    fontWeight: 800,
                    color: started ? COLORS.ok : COLORS.mu,
                    marginTop: 4,
                  }}
                >
                  {started ? "24/7 OK" : "Ready"}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
