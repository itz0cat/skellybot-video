import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, EASE_OUT_EXPO, SPRING_SNAPPY } from "../theme";

interface TapRippleProps {
  /** Frame (local to current Sequence) when the tap lands. */
  at: number;
  /** X position inside the positioned parent container (px or %). */
  x: number | string;
  /** Y position inside the positioned parent container (px or %). */
  y: number | string;
  color?: string;
  size?: number;
}

/**
 * Smooth spring-driven touch indicator + expanding ripple ring.
 */
export const TapRipple: React.FC<TapRippleProps> = ({
  at,
  x,
  y,
  color = COLORS.a,
  size = 112,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame - at;

  if (local < -6 || local > 48) return null;

  const ringProgress = interpolate(local, [0, 36], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_OUT_EXPO,
  });

  const ring2Progress = interpolate(local, [5, 42], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_OUT_EXPO,
  });

  const dotScale =
    local < 0
      ? interpolate(local, [-6, 0], [0.5, 1.05], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASE_OUT_EXPO,
        })
      : spring({
          fps,
          frame: local,
          config: SPRING_SNAPPY,
          from: 1.05,
          to: 0.72,
        });

  const dotOpacity =
    local < 0
      ? interpolate(local, [-6, 0], [0, 0.9], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : interpolate(local, [12, 34], [0.9, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: EASE_OUT_EXPO,
        });

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: size,
        height: size,
        transform: "translate(-50%, -50%)",
        pointerEvents: "none",
        zIndex: 50,
      }}
    >
      {/* Primary ripple */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "50%",
          border: `3px solid ${color}`,
          transform: `scale(${0.22 + ringProgress * 0.95})`,
          opacity: (1 - ringProgress) * 0.85,
        }}
      />
      {/* Secondary soft ripple */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "50%",
          background: color,
          transform: `scale(${0.18 + ring2Progress * 0.72})`,
          opacity: (1 - ring2Progress) * 0.24,
        }}
      />
      {/* Touch fingertip dot */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: 28,
          height: 28,
          borderRadius: "50%",
          background: "rgba(255,255,255,0.92)",
          boxShadow: `0 4px 16px rgba(12,18,32,0.45)`,
          transform: `translate(-50%, -50%) scale(${dotScale})`,
          opacity: dotOpacity,
        }}
      />
    </div>
  );
};
