import React from "react";
import { AbsoluteFill } from "remotion";
import { SkellyLogo } from "../../components/SkellyLogo";

// Redrawn from the phone's screenshots (720x1600). Third-party icons are plain tiles.
type S = React.CSSProperties;
const at = (left: number, top: number, extra: S = {}): S => ({ position: "absolute", left, top, whiteSpace: "nowrap", color: "#fff", ...extra });
const NAVY = "#003351";

export const StatusBar = () => (
  <>
    <div style={at(112, 30, { fontSize: 27, fontWeight: 700 })}>3:19</div>
    <div style={at(520, 34, { display: "flex", gap: 6, alignItems: "flex-end" })}>
      {[9, 14, 19, 24].map((h) => <div key={h} style={{ width: 6, height: h, background: "#fff" }} />)}
    </div>
    <div style={at(618, 35, { width: 40, height: 20, border: "2px solid #ccc", borderRadius: 6, fontSize: 17, textAlign: "center", lineHeight: "20px" })}>33</div>
  </>
);

const Wallpaper = () => (
  <AbsoluteFill style={{ background: "linear-gradient(#000 0%, #03111b 30%, #0b3a52 70%, #0a2b40 100%)" }}>
    {[[310, 540, 370, 12], [-90, 640, 340, -8], [160, 880, 400, -20], [590, 860, 330, 6], [-40, 1230, 360, 24], [380, 1260, 380, -6]].map(([x, y, w, r]) => (
      <div key={`${x}${y}`} style={at(x, y, { width: w, height: w, borderRadius: 80, transform: `rotate(${r}deg)`, background: "linear-gradient(135deg, rgba(170,230,250,.45), rgba(30,110,150,.25) 45%, rgba(5,40,65,.5))", border: "3px solid rgba(190,235,250,.35)" })} />
    ))}
  </AbsoluteFill>
);

const Tile: React.FC<{ x: number; y: number; bg: string; label?: string; mark?: string; size?: number }> = ({ x, y, bg, label, mark = "", size = 90 }) => (
  <>
    <div style={at(x, y, { width: size, height: size, borderRadius: 24, background: bg, fontSize: 40, fontWeight: 700, textAlign: "center", lineHeight: `${size}px`, color: bg === "#fff" ? "#555" : "#fff" })}>{mark}</div>
    {label && <div style={at(x - 30, y + size + 18, { width: size + 60, textAlign: "center", fontSize: 25 })}>{label}</div>}
  </>
);

export const Home = () => (
  <AbsoluteFill>
    <Wallpaper />
    <div style={at(36, 290, { fontSize: 148, fontWeight: 400, lineHeight: "146px" })}>3<br />18</div>
    <div style={at(33, 606, { fontSize: 27, lineHeight: "42px" })}>Thu, 31 Dec<br />Overcast 19°C</div>
    <Tile x={27} y={1305} bg="#fff" mark="P" />
    <Tile x={171} y={1305} bg="#fff" mark="M" />
    <Tile x={315} y={1305} bg="#e62117" mark="▶" />
    <Tile x={459} y={1305} bg="#1a73e8" mark="C" />
    <Tile x={603} y={1305} bg="#aeb3c0" mark="◉" />
    <div style={at(25, 1466, { width: 670, height: 88, borderRadius: 44, background: NAVY, fontSize: 34, lineHeight: "84px", paddingLeft: 30 })}>⠿</div>
  </AbsoluteFill>
);

const APPS: [string, string, string][] = [
  ["Recorder", "#eee", "|||"], ["Remote Ga…", "#f44336", "✚"], ["Roblox", "#335fff", "R"], ["Screen Lock", "#9b9ca8", "■"], ["Settings", "#a5aab4", "⚙"],
  ["Shizuku", "#4d59ba", "S"], ["SkellyBot", "", ""], ["Termux", "#000", ">_"], ["Theme Store", "#8547e8", "★"], ["Usage Tips", "#1fb8a8", "?"],
  ["Videos", "#f0586a", "▶"], ["Weather", "#3b82f6", "☁"], ["YT Music", "#111", "M"], ["YT Studio", "#e62117", "▶"], ["ZArchiver", "#5a9e12", "ZA"],
];
export const Drawer = () => (
  <AbsoluteFill>
    <Wallpaper />
    <AbsoluteFill style={{ background: "rgba(2,10,18,.6)" }} />
    <div style={at(38, 104, { width: 644, height: 88, borderRadius: 44, background: NAVY, fontSize: 36, lineHeight: "88px", color: "#8ea6b8", textIndent: 133 })}>Search apps</div>
    {APPS.map(([label, bg, mark], n) => {
      const x = 40 + (n % 5) * 137.5;
      const y = 974 + Math.floor(n / 5) * 224 - 224 * 0;
      const top = y - 0;
      return label === "SkellyBot" ? (
        <React.Fragment key={label}>
          <div style={at(x, top)}><SkellyLogo size={90} style={{ borderRadius: 24 }} /></div>
          <div style={at(x - 30, top + 108, { width: 150, textAlign: "center", fontSize: 25 })}>{label}</div>
        </React.Fragment>
      ) : <Tile key={label} x={x} y={top} bg={bg} mark={mark} label={label} />;
    })}
  </AbsoluteFill>
);

export const Chrome: React.FC<{ progress: number; started: boolean }> = ({ progress, started }) => (
  <AbsoluteFill style={{ background: "linear-gradient(#14233f, #0b1321 55%, #0f2433)" }}>
    <div style={at(0, 0, { width: 720, height: 184, background: "#10141b", borderBottom: "2px solid #444a55" })} />
    <div style={at(32, 100, { fontSize: 50 })}>⌂</div>
    <div style={at(96, 88, { width: 328, height: 80, borderRadius: 40, background: "#2b3038", fontSize: 32, lineHeight: "80px", textAlign: "center" })}>skellybot.vercel.app</div>
    <div style={at(458, 96, { fontSize: 52 })}>+</div>
    <div style={at(558, 110, { width: 32, height: 30, border: "3px solid #fff", borderRadius: 8, fontSize: 21, textAlign: "center", lineHeight: "30px" })}>4</div>
    <div style={at(662, 100, { fontSize: 46, fontWeight: 700 })}>⋮</div>
    <div style={at(0, 186, { width: 720, height: 126, background: "#0d1528", borderBottom: "2px solid #232c42" })} />
    <div style={at(32, 216, { width: 60, height: 60, border: "2px solid #3a4866", borderRadius: 14, color: "#5b9bff", fontSize: 32, fontWeight: 700, textAlign: "center", lineHeight: "60px" })}>S</div>
    <div style={at(112, 224, { fontSize: 40, fontWeight: 700 })}>SkellyBot</div>
    <div style={at(320, 229, { fontSize: 33, color: "#a9b3c9" })}>Site</div>
    <div style={at(409, 229, { fontSize: 33, fontWeight: 700 })}>Download</div>
    <div style={at(596, 199, { fontSize: 33, color: "#a9b3c9", lineHeight: "48px" })}>My<br />key</div>
    <div style={at(32, 430, { width: 16, height: 16, borderRadius: 8, background: "#5b9bff" })} />
    <div style={at(65, 418, { fontSize: 32, color: "#a9b3c9", fontFamily: "monospace" })}>Latest build · 1.5.5</div>
    <div style={at(32, 486, { fontSize: 61, fontWeight: 700, lineHeight: "73px" })}>Grab your build.<br />It starts right away.</div>
    <div style={at(32, 662, { fontSize: 33, lineHeight: "48px", color: "#a9b3c9" })}>
      Direct <b style={{ color: "#fff" }}>Windows</b> &amp; <b style={{ color: "#fff" }}>Android</b> downloads<br />hosted on GitHub Releases — zero wait,<br />instant browser download, <b style={{ color: "#fff" }}>$0 site</b><br /><b style={{ color: "#fff" }}>bandwidth</b>. Built-in auto-updater on<br />Windows keeps SkellyBot current<br />automatically.
    </div>
    <div style={at(0, 998, { width: 720, height: 96, borderRadius: 16, background: "#4f94ff", color: "#0a1020", fontSize: 32, fontWeight: 700, textAlign: "center", lineHeight: "96px" })}>⤓ Download APK (arm64-v8a · 174 MB)</div>
    <div style={at(289, 1150, { fontSize: 33, color: "#a9b3c9", textDecoration: "underline" })}>Get a key</div>
    {["Version 1.5.5", "GitHub Releases CDN", "bananaSMP only", "Android arm64-v8a"].map((t, n) => (
      <div key={t} style={at(32, 1264 + n * 84, { height: 64, lineHeight: "64px", padding: "0 34px", borderRadius: 32, border: "2px solid #26304a", background: "#0d1424", fontSize: 31, fontFamily: "monospace", color: "#a9b3c9" })}>{t}</div>
    ))}
    {started && (
      <div style={at(20, 1450, { width: 680, height: 120, borderRadius: 20, background: "#2b3038" })}>
        <div style={at(28, 26, { fontSize: 28 })}>{progress < 1 ? "Downloading file…" : "File downloaded"}</div>
        <div style={at(28, 72, { fontSize: 22, color: "#bbb" })}>SkellyBot-1.5.5-arm64-v8a.apk · {Math.round(progress * 174)} / 174 MB</div>
      </div>
    )}
  </AbsoluteFill>
);

const Row: React.FC<{ y: number; name: string; meta: string }> = ({ y, name, meta }) => (
  <>
    <div style={at(32, y, { width: 72, height: 72, borderRadius: 36, background: "#1b2028" })} />
    <div style={at(56, y + 18, { width: 24, height: 34, borderRadius: 4, background: "#e3e5ea" })} />
    <div style={at(136, y - 2, { fontSize: 31, color: "#e8eaed" })}>{name}</div>
    <div style={at(136, y + 40, { fontSize: 27, color: "#bdc1c9" })}>{meta}</div>
    <div style={at(662, y + 10, { fontSize: 38, fontWeight: 700 })}>⋮</div>
  </>
);
export const Downloads = () => (
  <AbsoluteFill style={{ background: "#11151c" }}>
    <div style={at(32, 104, { fontSize: 43 })}>Downloads</div>
    <div style={at(442, 100, { fontSize: 48 })}>⚙</div>
    <div style={at(545, 100, { fontSize: 46, transform: "rotate(-45deg)" })}>⚲</div>
    <div style={at(636, 92, { fontSize: 62 })}>×</div>
    <div style={at(32, 190, { fontSize: 31 })}>31 Dec 2026</div>
    <Row y={264} name="SkellyBot-1.5.5-arm64-v8a.apk" meta="174 MB • github.com" />
    <div style={at(32, 420, { fontSize: 31 })}>27 Dec 2026</div>
    <Row y={494} name="notes.pdf" meta="3.40 MB • example.com" />
    <Row y={622} name="photo-pack.zip" meta="232 kB • example.com" />
  </AbsoluteFill>
);

export const InstallDialog: React.FC<{ state: "ask" | "busy" | "done" }> = ({ state }) => (
  <AbsoluteFill style={{ background: "rgba(0,0,0,.6)" }}>
    <div style={at(50, 670, { width: 620, height: 330, borderRadius: 8, background: "#1b1c1e" })} />
    <div style={at(98, 706)}><SkellyLogo size={64} style={{ borderRadius: 6 }} /></div>
    <div style={at(178, 716, { fontSize: 40 })}>SkellyBot</div>
    <div style={at(98, 792, { fontSize: 31 })}>{state === "ask" ? "Do you want to install this app?" : state === "busy" ? "Installing…" : "App installed."}</div>
    {state !== "busy" && (
      <div style={at(340, 924, { width: 283, textAlign: "right", fontSize: 28, fontWeight: 500, color: "#cfe3ff", display: "flex", justifyContent: "flex-end", gap: 50 })}>
        <span>{state === "ask" ? "CANCEL" : "DONE"}</span><span>{state === "ask" ? "INSTALL" : "OPEN"}</span>
      </div>
    )}
  </AbsoluteFill>
);

// No screenshot of these two screens yet: standard Android layout.
export const UnknownSources: React.FC<{ dialog: boolean; on: boolean }> = ({ dialog, on }) => (
  <AbsoluteFill style={{ background: "#11151c" }}>
    <div style={at(32, 104, { fontSize: 40 })}>← Install unknown apps</div>
    <div style={at(32, 500, { fontSize: 31 })}>Allow from this source</div>
    <div style={at(590, 496, { width: 92, height: 48, borderRadius: 24, background: on ? "#4f94ff" : "#4a4f58" })} />
    <div style={at(on ? 638 : 594, 500, { width: 40, height: 40, borderRadius: 20, background: "#fff" })} />
    {dialog && (
      <AbsoluteFill style={{ background: "rgba(0,0,0,.6)" }}>
        <div style={at(50, 730, { width: 620, height: 330, borderRadius: 8, background: "#1b1c1e" })} />
        <div style={at(98, 780, { fontSize: 29, lineHeight: "44px" })}>For your security, your phone is not<br />allowed to install unknown apps from<br />this source.</div>
        <div style={at(390, 984, { fontSize: 28, fontWeight: 500, color: "#cfe3ff" })}>CANCEL</div>
        <div style={at(534, 984, { fontSize: 28, fontWeight: 500, color: "#cfe3ff" })}>SETTINGS</div>
      </AbsoluteFill>
    )}
  </AbsoluteFill>
);
