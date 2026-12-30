import React from "react";
import { interpolate, spring, useVideoConfig } from "remotion";
import { COLORS, FONT_MONO, SPRING_SMOOTH, SPRING_SNAPPY } from "../theme";

interface ToggleItem {
  label: string;
  badge?: string;
  flipAt: number;
  initiallyOn?: boolean;
}

const TOGGLES: ToggleItem[] = [
  { label: "Auto Order Macro (-order)", badge: "GOLD", flipAt: 112 },
  { label: "Auto Bone Macro (-shop)", flipAt: 158 },
  { label: "Auto Spawner Loop (-spawner)", flipAt: 204, initiallyOn: false },
  { label: "Overnight Retry Mode", flipAt: -10, initiallyOn: true },
];

interface ConfigScreenProps {
  frame: number;
}

export const ConfigScreen: React.FC<ConfigScreenProps> = ({ frame }) => {
  const { fps } = useVideoConfig();
  const cardEnter = spring({ fps, frame: Math.max(0, frame - 6), config: SPRING_SMOOTH });
  const delayCardEnter = spring({ fps, frame: Math.max(0, frame - 26), config: SPRING_SMOOTH });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* Startup Macros Card */}
      <div
        style={{
          background: COLORS.s,
          border: `2px solid ${COLORS.line}`,
          borderRadius: 22,
          padding: 20,
          opacity: interpolate(cardEnter, [0, 1], [0, 1]),
          transform: `translateY(${(1 - cardEnter) * 26}px)`,
        }}
      >
        <div
          style={{
            fontSize: 18,
            fontWeight: 800,
            color: COLORS.t,
            marginBottom: 8,
            letterSpacing: -0.2,
          }}
        >
          Startup Macros
        </div>

        {TOGGLES.map((item, idx) => {
          const isOn = item.initiallyOn ? true : frame >= item.flipAt;
          const knob = item.initiallyOn
            ? 1
            : spring({
                fps,
                frame: Math.max(0, frame - item.flipAt),
                config: SPRING_SNAPPY,
              });
          const pos = isOn ? knob : 0;

          return (
            <div
              key={item.label}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                padding: "16px 0",
                borderBottom:
                  idx < TOGGLES.length - 1 ? "1px solid rgba(37, 52, 86, 0.55)" : "none",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 16, fontWeight: 600 }}>
                <span>{item.label}</span>
                {item.badge && (
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 800,
                      padding: "2px 7px",
                      borderRadius: 6,
                      background: "rgba(245, 158, 11, 0.16)",
                      border: "1px solid rgba(245, 158, 11, 0.45)",
                      color: COLORS.gold,
                    }}
                  >
                    {item.badge}
                  </span>
                )}
              </div>
              {/* Spring Toggle Switch */}
              <div
                style={{
                  width: 56,
                  height: 32,
                  borderRadius: 99,
                  background: isOn ? COLORS.a : "#1d2942",
                  border: `1.5px solid ${isOn ? COLORS.a : COLORS.line}`,
                  position: "relative",
                  flex: "none",
                  boxShadow: isOn ? "0 0 14px rgba(100, 149, 237, 0.32)" : "none",
                }}
              >
                <div
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: "50%",
                    background: "#ffffff",
                    position: "absolute",
                    top: 2.5,
                    left: 3,
                    transform: `translateX(${pos * 23}px)`,
                    boxShadow: "0 2px 6px rgba(0,0,0,0.3)",
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Macro Delays Card */}
      <div
        style={{
          background: COLORS.s,
          border: `2px solid ${COLORS.line}`,
          borderRadius: 22,
          padding: 20,
          opacity: interpolate(delayCardEnter, [0, 1], [0, 1]),
          transform: `translateY(${(1 - delayCardEnter) * 28}px)`,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontSize: 18,
            fontWeight: 800,
            marginBottom: 14,
          }}
        >
          <span>Macro Delays</span>
          <span
            style={{
              fontSize: 11,
              fontWeight: 800,
              padding: "2px 7px",
              borderRadius: 6,
              background: "rgba(245, 158, 11, 0.16)",
              border: "1px solid rgba(245, 158, 11, 0.45)",
              color: COLORS.gold,
            }}
          >
            GOLD
          </span>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          {[
            { label: "Order Delay", val: "1500 ms" },
            { label: "Bone Delay", val: "1500 ms" },
            { label: "Action Delay", val: "1500 ms" },
            { label: "Reconnect", val: "8000 ms" },
          ].map((field) => (
            <div key={field.label}>
              <div style={{ fontSize: 12, color: COLORS.mu, fontWeight: 600, marginBottom: 6 }}>
                {field.label}
              </div>
              <div
                style={{
                  background: COLORS.bgDeep,
                  border: `1px solid ${COLORS.line}`,
                  borderRadius: 12,
                  padding: "11px 14px",
                  fontFamily: FONT_MONO,
                  fontSize: 15,
                  fontWeight: 600,
                  color: COLORS.t,
                }}
              >
                {field.val}
              </div>
            </div>
          ))}
        </div>

        <div
          style={{
            marginTop: 18,
            background: COLORS.a,
            color: "#fff",
            textAlign: "center",
            fontWeight: 700,
            fontSize: 16,
            padding: "14px",
            borderRadius: 14,
            boxShadow: `0 4px 0 ${COLORS.aShadow}`,
          }}
        >
          Save &amp; Apply Config
        </div>
      </div>
    </div>
  );
};
