import React from "react";
import { COLORS, FONT_SANS } from "../theme";
import { SkellyLogo } from "./SkellyLogo";

export type DesktopTab = "bots" | "console" | "config";

interface DesktopFrameProps {
  activeTab: DesktopTab;
  tabProgress: number; // 0..2 smooth spring
  activeBotsCount: number;
  startPressed?: boolean;
  children: React.ReactNode;
}

const RAIL_ITEMS: { id: DesktopTab; label: string; icon: React.ReactNode }[] = [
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
];

const TITLES: Record<DesktopTab, string> = {
  bots: "Bots",
  console: "Live Console",
  config: "Config & Macros",
};

/**
 * Sleek SkellyBot desktop app window (1520 × 860 logical px) matching www/styles.css
 * left icon rail + top header bar + content viewport.
 */
export const DesktopFrame: React.FC<DesktopFrameProps> = ({
  activeTab,
  tabProgress,
  activeBotsCount,
  startPressed = false,
  children,
}) => {
  return (
    <div
      style={{
        width: 1520,
        height: 860,
        borderRadius: 22,
        background: COLORS.bg,
        border: `1.5px solid ${COLORS.line}`,
        boxShadow:
          "0 44px 120px rgba(0,0,0,0.68), 0 0 0 1px rgba(100,149,237,0.22), inset 0 1px 0 rgba(255,255,255,0.06)",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        fontFamily: FONT_SANS,
        color: COLORS.t,
        position: "relative",
      }}
    >
      {/* Window Title Bar */}
      <div
        style={{
          height: 44,
          background: "#090f1d",
          borderBottom: `1px solid ${COLORS.line2}`,
          padding: "0 18px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flex: "none",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <SkellyLogo size={20} style={{ borderRadius: 5 }} />
          <span style={{ fontSize: 13.5, fontWeight: 700, color: COLORS.mu }}>
            SkellyBot · CatLabs
          </span>
        </div>
        <div style={{ display: "flex", gap: 14, color: COLORS.mu, fontSize: 13 }}>
          <span>—</span>
          <span>□</span>
          <span>×</span>
        </div>
      </div>

      {/* App Shell: Left Icon Rail + Main */}
      <div style={{ flex: 1, display: "flex", minHeight: 0 }}>
        {/* Left Icon Rail */}
        <aside
          style={{
            width: 96,
            background: "#0b1322",
            borderRight: `1px solid ${COLORS.line2}`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            padding: "22px 0",
            gap: 14,
            flex: "none",
            position: "relative",
          }}
        >
          <SkellyLogo
            size={44}
            style={{
              borderRadius: 12,
              marginBottom: 14,
              boxShadow: "0 8px 20px rgba(100,149,237,0.28)",
            }}
          />

          <div style={{ position: "relative", width: 70, display: "flex", flexDirection: "column", gap: 12 }}>
            {/* Sliding active indicator */}
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: 70,
                height: 62,
                borderRadius: 14,
                background: "rgba(100,149,237,0.18)",
                border: `1.5px solid ${COLORS.a}`,
                transform: `translateY(${tabProgress * 74}px)`,
              }}
            />
            {RAIL_ITEMS.map((item) => {
              const active = item.id === activeTab;
              return (
                <div
                  key={item.id}
                  style={{
                    position: "relative",
                    zIndex: 2,
                    width: 70,
                    height: 62,
                    borderRadius: 14,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 5,
                    color: active ? COLORS.a : COLORS.mu,
                    fontSize: 11.5,
                    fontWeight: active ? 700 : 600,
                  }}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </div>
              );
            })}
          </div>
        </aside>

        {/* Main Column */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
          {/* Top Header Bar */}
          <header
            style={{
              height: 76,
              padding: "0 28px",
              borderBottom: `1px solid ${COLORS.line2}`,
              background: "rgba(11,19,34,0.65)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 16,
              flex: "none",
            }}
          >
            <div>
              <div style={{ fontSize: 24, fontWeight: 800, letterSpacing: -0.5, lineHeight: 1.1 }}>
                {TITLES[activeTab]}
              </div>
              <div style={{ fontSize: 13, color: COLORS.mu, marginTop: 2 }}>
                {activeBotsCount} Active · 24/7 Watchdog Armed
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span
                style={{
                  fontSize: 12.5,
                  fontWeight: 700,
                  padding: "6px 12px",
                  borderRadius: 99,
                  background: "rgba(245,158,11,0.14)",
                  border: "1px solid rgba(245,158,11,0.42)",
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
                    activeBotsCount > 0 ? "rgba(16,185,129,0.14)" : "rgba(100,149,237,0.14)",
                  border: `1px solid ${
                    activeBotsCount > 0 ? "rgba(16,185,129,0.42)" : "rgba(100,149,237,0.42)"
                  }`,
                  color: activeBotsCount > 0 ? COLORS.ok : COLORS.a,
                }}
              >
                {activeBotsCount} Active
              </span>
              <div
                style={{
                  marginLeft: 6,
                  padding: "9px 15px",
                  borderRadius: 11,
                  background: COLORS.s,
                  border: `1px solid ${COLORS.line}`,
                  fontSize: 13.5,
                  fontWeight: 700,
                }}
              >
                + Add Bot
              </div>
              <div
                style={{
                  padding: "9px 16px",
                  borderRadius: 11,
                  background: COLORS.okBtn,
                  color: "#fff",
                  fontSize: 13.5,
                  fontWeight: 700,
                  transform: `translateY(${startPressed ? 2 : 0}px)`,
                }}
              >
                Start All
              </div>
              <div
                style={{
                  padding: "9px 16px",
                  borderRadius: 11,
                  background: COLORS.badBtn,
                  color: "#fff",
                  fontSize: 13.5,
                  fontWeight: 700,
                }}
              >
                Stop All
              </div>
            </div>
          </header>

          {/* Main Viewport */}
          <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>{children}</div>
        </div>
      </div>
    </div>
  );
};
