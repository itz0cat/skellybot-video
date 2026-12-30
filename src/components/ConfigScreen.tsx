import React from "react";
import { interpolate, spring, useVideoConfig } from "remotion";
import { COLORS, FONT_MONO, SPRING_SMOOTH, SPRING_SNAPPY } from "../theme";

interface ToggleItem {
  label: string;
  badge?: string;
  flipAt: number;
  initiallyOn?: boolean;
}

const MACRO_TOGGLES: ToggleItem[] = [
  { label: "Auto Order Macro (-order)", badge: "GOLD", flipAt: 97 },
  { label: "Auto Bone Macro (-shop)", flipAt: 143 },
  { label: "Auto Spawner Loop (-spawner)", flipAt: 189 },
];

const SESSION_TOGGLES: ToggleItem[] = [
  { label: "Log In-Game Chat", flipAt: -10, initiallyOn: true },
  { label: "Overnight Retry Mode", flipAt: -10, initiallyOn: true },
  { label: "Quit on Spawner AFK", flipAt: -10, initiallyOn: false },
];

interface ConfigScreenProps {
  frame: number;
  saveTapAt: number;
}

const ToggleRow: React.FC<{
  item: ToggleItem;
  frame: number;
  isLast: boolean;
}> = ({ item, frame, isLast }) => {
  const { fps } = useVideoConfig();
  const isOn = item.initiallyOn ? true : item.flipAt >= 0 && frame >= item.flipAt;
  const knob =
    item.flipAt < 0
      ? item.initiallyOn
        ? 1
        : 0
      : spring({
          fps,
          frame: Math.max(0, frame - item.flipAt),
          config: SPRING_SNAPPY,
        });
  const pos = isOn ? knob : 0;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 10,
        padding: "13px 0",
        borderBottom: isLast ? "none" : "1px solid rgba(37, 52, 86, 0.55)",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          fontSize: 15.5,
          fontWeight: 600,
          color: COLORS.t,
        }}
      >
        <span>{item.label}</span>
        {item.badge && (
          <span
            style={{
              fontSize: 10.5,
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
      <div
        style={{
          width: 54,
          height: 30,
          borderRadius: 99,
          background: isOn ? COLORS.a : "#1d2942",
          border: `1.5px solid ${isOn ? COLORS.a : COLORS.line}`,
          position: "relative",
          flex: "none",
          boxShadow: isOn ? "0 0 12px rgba(100, 149, 237, 0.30)" : "none",
        }}
      >
        <div
          style={{
            width: 22,
            height: 22,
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
};

export const ConfigScreen: React.FC<ConfigScreenProps> = ({ frame, saveTapAt }) => {
  const { fps } = useVideoConfig();
  const cardEnter = spring({ fps, frame: Math.max(0, frame - 6), config: SPRING_SMOOTH });
  const delayCardEnter = spring({ fps, frame: Math.max(0, frame - 22), config: SPRING_SMOOTH });

  const savePressed = frame >= saveTapAt && frame <= saveTapAt + 12;
  const saved = frame >= saveTapAt + 6;
  const toastAnim = spring({
    fps,
    frame: Math.max(0, frame - (saveTapAt + 6)),
    config: SPRING_SNAPPY,
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14, position: "relative" }}>
      {/* Startup Macros & Session Card */}
      <div
        style={{
          background: COLORS.s,
          border: `2px solid ${COLORS.line}`,
          borderRadius: 22,
          padding: "18px 20px",
          opacity: interpolate(cardEnter, [0, 1], [0, 1]),
          transform: `translateY(${(1 - cardEnter) * 26}px)`,
        }}
      >
        <div style={{ fontSize: 17.5, fontWeight: 800, color: COLORS.t, marginBottom: 4 }}>
          Startup Macros
        </div>
        {MACRO_TOGGLES.map((item, idx) => (
          <ToggleRow
            key={item.label}
            item={item}
            frame={frame}
            isLast={idx === MACRO_TOGGLES.length - 1}
          />
        ))}

        <div
          style={{
            fontSize: 17.5,
            fontWeight: 800,
            color: COLORS.t,
            margin: "16px 0 4px",
          }}
        >
          Logging &amp; Session
        </div>
        {SESSION_TOGGLES.map((item, idx) => (
          <ToggleRow
            key={item.label}
            item={item}
            frame={frame}
            isLast={idx === SESSION_TOGGLES.length - 1}
          />
        ))}
      </div>

      {/* Gold Controls & Macro Delays Card */}
      <div
        style={{
          background: COLORS.s,
          border: `2px solid ${COLORS.line}`,
          borderRadius: 22,
          padding: "18px 20px",
          opacity: interpolate(delayCardEnter, [0, 1], [0, 1]),
          transform: `translateY(${(1 - delayCardEnter) * 28}px)`,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontSize: 17.5,
            fontWeight: 800,
            marginBottom: 12,
          }}
        >
          <span>Macro Delays</span>
          <span
            style={{
              fontSize: 10.5,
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

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 11 }}>
          {[
            { label: "Order Delay", val: "1500 ms" },
            { label: "Bone Delay", val: "1500 ms" },
            { label: "Action Delay", val: "1500 ms" },
            { label: "Reconnect", val: "8000 ms" },
          ].map((field) => (
            <div key={field.label}>
              <div style={{ fontSize: 11.5, color: COLORS.mu, fontWeight: 600, marginBottom: 5 }}>
                {field.label}
              </div>
              <div
                style={{
                  background: COLORS.bgDeep,
                  border: `1px solid ${COLORS.line}`,
                  borderRadius: 12,
                  padding: "10px 13px",
                  fontFamily: FONT_MONO,
                  fontSize: 14.5,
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
            marginTop: 16,
            background: saved ? COLORS.okBtn : COLORS.a,
            color: "#fff",
            textAlign: "center",
            fontWeight: 700,
            fontSize: 16,
            padding: "14px",
            borderRadius: 14,
            transform: `translateY(${savePressed ? 3 : 0}px)`,
            boxShadow: savePressed
              ? "0 0 0 transparent"
              : `0 4px 0 ${saved ? COLORS.okShadow : COLORS.aShadow}`,
          }}
        >
          {saved ? "Saved & Applied" : "Save & Apply Config"}
        </div>
      </div>

      {/* Crisp Mobile Toast on Save */}
      {saved && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: 8,
            transform: `translateX(-50%) translateY(${(1 - toastAnim) * 18}px) scale(${0.92 + toastAnim * 0.08})`,
            opacity: interpolate(toastAnim, [0, 1], [0, 1]),
            background: "#ffffff",
            color: COLORS.bg,
            fontWeight: 800,
            fontSize: 14.5,
            padding: "10px 22px",
            borderRadius: 99,
            boxShadow: "0 12px 28px rgba(0,0,0,0.45)",
            whiteSpace: "nowrap",
            zIndex: 30,
          }}
        >
          Config saved &amp; applied
        </div>
      )}
    </div>
  );
};
