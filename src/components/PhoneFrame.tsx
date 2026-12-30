import React from "react";
import { COLORS, FONT_SANS } from "../theme";
import { SkellyLogo } from "./SkellyLogo";

export type AppTab = "bots" | "console" | "config" | "tools" | "license";

interface PhoneFrameProps {
  activeTab: AppTab;
  /** Numeric index 0..4 (interpolated for silky sliding active pill). */
  tabProgress: number;
  activeBotsCount: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}

const NAV_ITEMS: { id: AppTab; label: string; icon: React.ReactNode }[] = [
  {
    id: "bots",
    label: "Bots",
    icon: (
      <svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={2.1}>
        <rect x="3" y="4" width="18" height="14" rx="2" />
        <path d="M3 9h18" />
      </svg>
    ),
  },
  {
    id: "console",
    label: "Console",
    icon: (
      <svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={2.1}>
        <path d="M4 18V6l6 6-6 6zM13 18h7" />
      </svg>
    ),
  },
  {
    id: "config",
    label: "Config",
    icon: (
      <svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={2.1}>
        <circle cx="12" cy="12" r="3" />
        <path d="M4 12h2M18 12h2M12 4v2M12 18v2M6.3 6.3l1.4 1.4M16.3 16.3l1.4 1.4M6.3 17.7l1.4-1.4M16.3 7.7l1.4-1.4" />
      </svg>
    ),
  },
  {
    id: "tools",
    label: "Tools",
    icon: (
      <svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={2.1}>
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18" />
      </svg>
    ),
  },
  {
    id: "license",
    label: "License",
    icon: (
      <svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={2.1}>
        <path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z" />
      </svg>
    ),
  },
];

/**
 * Sleek Android phone mockup faithfully rendering SkellyBot's mobile shell
 * (compact topbar, pill bottom nav, fake data only).
 * Dimensions: 600 × 1240 logical px.
 */
export const PhoneFrame: React.FC<PhoneFrameProps> = ({
  activeTab,
  tabProgress,
  activeBotsCount,
  children,
  style,
}) => {
  return (
    <div
      style={{
        width: 600,
        height: 1240,
        borderRadius: 58,
        padding: 14,
        background: "linear-gradient(155deg, #273759 0%, #141d32 42%, #0e1526 100%)",
        boxShadow:
          "0 44px 110px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(100, 149, 237, 0.28), inset 0 1px 0 rgba(255,255,255,0.12)",
        position: "relative",
        fontFamily: FONT_SANS,
        color: COLORS.t,
        ...style,
      }}
    >
      {/* Screen */}
      <div
        style={{
          width: "100%",
          height: "100%",
          borderRadius: 46,
          background: COLORS.bg,
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          position: "relative",
          border: "1px solid rgba(37, 52, 86, 0.7)",
        }}
      >
        {/* Android Status Bar */}
        <div
          style={{
            height: 50,
            padding: "0 28px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 15,
            fontWeight: 600,
            color: COLORS.t,
            background: "rgba(12, 18, 32, 0.96)",
            position: "relative",
            flex: "none",
          }}
        >
          <span>09:41</span>
          {/* Punch-hole camera */}
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: 13,
              width: 22,
              height: 22,
              borderRadius: "50%",
              background: "#05080f",
              border: "2px solid #1e2a45",
              transform: "translateX(-50%)",
            }}
          />
          <div style={{ display: "flex", alignItems: "center", gap: 8, color: COLORS.mu }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 18a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm-4.9-2.8a7 7 0 0 1 9.8 0l1.4-1.4a9 9 0 0 0-12.6 0l1.4 1.4zm-3.5-3.5a12 12 0 0 1 16.8 0l1.4-1.4a14 14 0 0 0-19.6 0l1.4 1.4z" />
            </svg>
            <div
              style={{
                width: 26,
                height: 13,
                borderRadius: 4,
                border: "1.5px solid #94a3b8",
                padding: 2,
                display: "flex",
                alignItems: "center",
              }}
            >
              <div style={{ width: "86%", height: "100%", background: COLORS.ok, borderRadius: 2 }} />
            </div>
          </div>
        </div>

        {/* App Mobile Topbar */}
        <header
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            padding: "10px 20px 14px",
            background: "rgba(12, 18, 32, 0.96)",
            borderBottom: `1px solid ${COLORS.line}`,
            flex: "none",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <SkellyLogo
              size={44}
              style={{ borderRadius: 12, boxShadow: "0 6px 16px rgba(100, 149, 237, 0.32)" }}
            />
            <div>
              <div style={{ fontWeight: 800, fontSize: 21, letterSpacing: -0.3, lineHeight: 1.1 }}>
                SkellyBot
              </div>
              <div style={{ fontSize: 13, color: COLORS.a, fontWeight: 600, marginTop: 2 }}>
                CatLabs · Mobile
              </div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <span
              style={{
                fontSize: 12.5,
                fontWeight: 700,
                padding: "6px 12px",
                borderRadius: 99,
                background: "rgba(245, 158, 11, 0.14)",
                border: "1px solid rgba(245, 158, 11, 0.42)",
                color: COLORS.gold,
              }}
            >
              Gold
            </span>
            <span
              style={{
                fontSize: 12.5,
                fontWeight: 700,
                padding: "6px 12px",
                borderRadius: 99,
                background:
                  activeBotsCount > 0 ? "rgba(16, 185, 129, 0.14)" : "rgba(100, 149, 237, 0.14)",
                border: `1px solid ${
                  activeBotsCount > 0 ? "rgba(16, 185, 129, 0.45)" : "rgba(100, 149, 237, 0.42)"
                }`,
                color: activeBotsCount > 0 ? COLORS.ok : COLORS.a,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {activeBotsCount} Active
            </span>
          </div>
        </header>

        {/* Main Screen Viewport */}
        <div
          style={{
            flex: 1,
            position: "relative",
            overflow: "hidden",
            padding: "16px 18px 136px",
          }}
        >
          {children}
        </div>

        {/* Floating Pill Bottom Nav (matches restored mobile UI) */}
        <nav
          style={{
            position: "absolute",
            left: 16,
            right: 16,
            bottom: 30,
            padding: 8,
            borderRadius: 24,
            background: COLORS.rail,
            border: `2px solid ${COLORS.line}`,
            boxShadow: "0 16px 38px rgba(0,0,0,0.45)",
            zIndex: 20,
          }}
        >
          <div
            style={{
              position: "relative",
              display: "grid",
              gridTemplateColumns: "repeat(5, 1fr)",
            }}
          >
            {/* Sliding active pill */}
            <div
              style={{
                position: "absolute",
                top: 0,
                bottom: 0,
                left: 0,
                width: "20%",
                borderRadius: 17,
                background: COLORS.a,
                transform: `translateX(${tabProgress * 100}%)`,
                boxShadow: "0 4px 14px rgba(100, 149, 237, 0.36)",
              }}
            />
            {NAV_ITEMS.map((item) => {
              const isActive = item.id === activeTab;
              return (
                <div
                  key={item.id}
                  style={{
                    position: "relative",
                    zIndex: 2,
                    padding: "11px 4px",
                    borderRadius: 17,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 5,
                    color: isActive ? "#ffffff" : COLORS.mu,
                    fontSize: 12,
                    fontWeight: isActive ? 700 : 600,
                  }}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </div>
              );
            })}
          </div>
        </nav>

        {/* Android Gesture Handle */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: 10,
            width: 148,
            height: 5,
            borderRadius: 99,
            background: "rgba(241, 245, 249, 0.28)",
            transform: "translateX(-50%)",
          }}
        />
      </div>
    </div>
  );
};
