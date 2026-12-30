import React from "react";
import { interpolate, spring, useVideoConfig } from "remotion";
import { COLORS, FONT_MONO, SPRING_SMOOTH } from "../theme";

interface LogLine {
  time: string;
  tag: string;
  text: string;
  color: string;
  delay: number;
}

const LOG_LINES: LogLine[] = [
  { time: "09:41:02", tag: "NET", text: "Connected to Survival SMP", color: COLORS.ok, delay: 16 },
  { time: "09:41:04", tag: "BOT", text: "Auto Bone Macro enabled (1500ms)", color: COLORS.a, delay: 42 },
  { time: "09:41:08", tag: "SHOP", text: "Buying 36x Bone stacks...", color: COLORS.t, delay: 74 },
  { time: "09:41:13", tag: "DROP", text: "Dropped 2,304 bones (36 stacks)", color: COLORS.ok, delay: 108 },
  { time: "09:41:18", tag: "SAFE", text: "Auto-reconnect watchdog armed", color: COLORS.a, delay: 142 },
  { time: "09:41:24", tag: "CMD", text: "> -bal", color: COLORS.gold, delay: 204 },
  { time: "09:41:25", tag: "BAL", text: "Balance: $48.2M (+12.4M session)", color: COLORS.ok, delay: 226 },
  { time: "09:41:30", tag: "LOOP", text: "Cycle #14 queued · 0 disconnects", color: COLORS.mu, delay: 258 },
];

interface ConsoleScreenProps {
  frame: number;
  sendTapAt: number;
}

export const ConsoleScreen: React.FC<ConsoleScreenProps> = ({ frame, sendTapAt }) => {
  const { fps } = useVideoConfig();
  const shellEnter = spring({ fps, frame: Math.max(0, frame - 4), config: SPRING_SMOOTH });

  const typedLen = Math.floor(
    interpolate(frame, [160, 194], [0, 4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
  );
  const cmdText = "-bal".slice(0, typedLen);
  const showCursor = Math.floor(frame / 18) % 2 === 0 && frame < sendTapAt;
  const pressed = frame >= sendTapAt && frame <= sendTapAt + 12;

  return (
    <div
      style={{
        background: COLORS.s,
        border: `2px solid ${COLORS.line}`,
        borderRadius: 22,
        padding: 16,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        gap: 12,
        opacity: interpolate(shellEnter, [0, 1], [0, 1]),
        transform: `translateY(${(1 - shellEnter) * 20}px)`,
      }}
    >
      {/* Bot Tabs Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
        <div style={{ display: "flex", gap: 8 }}>
          {["BoneRunner", "NightFarmer"].map((name, i) => (
            <div
              key={name}
              style={{
                padding: "8px 14px",
                borderRadius: 12,
                fontSize: 13.5,
                fontWeight: 700,
                background: i === 0 ? COLORS.a : COLORS.s2,
                color: i === 0 ? "#fff" : COLORS.mu,
                border: `1px solid ${i === 0 ? COLORS.a : COLORS.line}`,
              }}
            >
              {name}
            </div>
          ))}
        </div>
        <div
          style={{
            padding: "7px 12px",
            borderRadius: 10,
            fontSize: 12.5,
            fontWeight: 600,
            background: COLORS.s2,
            border: `1px solid ${COLORS.line}`,
            color: COLORS.t,
          }}
        >
          Live
        </div>
      </div>

      {/* Rounded Console Log Box */}
      <div
        style={{
          flex: 1,
          background: COLORS.bgDeep,
          border: `1px solid ${COLORS.line}`,
          borderRadius: 16,
          padding: 16,
          fontFamily: FONT_MONO,
          fontSize: 14.5,
          lineHeight: 1.55,
          display: "flex",
          flexDirection: "column",
          gap: 12,
          overflow: "hidden",
        }}
      >
        {LOG_LINES.map((line) => {
          const enter = spring({ fps, frame: Math.max(0, frame - line.delay), config: SPRING_SMOOTH });
          if (frame < line.delay) return null;
          return (
            <div
              key={`${line.time}-${line.tag}`}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 2,
                opacity: interpolate(enter, [0, 1], [0, 1]),
                transform: `translateY(${(1 - enter) * 14}px)`,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ color: "#64748b", fontSize: 12.5 }}>{line.time}</span>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    padding: "2px 6px",
                    borderRadius: 5,
                    background: "rgba(100,149,237,0.12)",
                    color: line.color,
                  }}
                >
                  {line.tag}
                </span>
              </div>
              <div style={{ color: line.color === COLORS.mu ? COLORS.mu : COLORS.t, fontWeight: 500 }}>
                {line.text}
              </div>
            </div>
          );
        })}
      </div>

      {/* Command Input Bar */}
      <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
        <div
          style={{
            flex: 1,
            background: COLORS.bgDeep,
            border: `1.5px solid ${typedLen > 0 ? COLORS.a : COLORS.line}`,
            borderRadius: 14,
            padding: "13px 16px",
            fontFamily: FONT_MONO,
            fontSize: 15,
            color: cmdText ? COLORS.t : "#64748b",
            minHeight: 50,
            display: "flex",
            alignItems: "center",
          }}
        >
          <span>{frame < sendTapAt ? cmdText || "Type -bal, -shop on..." : "Type -bal, -shop on..."}</span>
          {showCursor && (
            <span
              style={{
                display: "inline-block",
                width: 2,
                height: 18,
                background: COLORS.a,
                marginLeft: 2,
              }}
            />
          )}
        </div>
        <div
          style={{
            background: COLORS.a,
            color: "#fff",
            fontWeight: 700,
            fontSize: 15,
            padding: "13px 22px",
            borderRadius: 14,
            transform: `translateY(${pressed ? 3 : 0}px)`,
            boxShadow: pressed ? "0 0 0 transparent" : `0 4px 0 ${COLORS.aShadow}`,
          }}
        >
          Send
        </div>
      </div>
    </div>
  );
};
