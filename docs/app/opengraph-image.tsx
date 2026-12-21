import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { getAwesome } from "@/lib/site";

export const alt = "Awesome Apple Notes";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const INK = "#1d1d1f";
const MUTED = "#6e6e73";
const YELLOW = "#ffcc00";
const PAPER = "#f7f4ec";
const LINE = "rgba(29,29,31,0.09)";

const root = process.cwd();
const [icon, medium, semibold, bold, extrabold] = await Promise.all([
  readFile(join(root, "public/notes-app-icon.png")),
  readFile(join(root, "node_modules/@fontsource/inter/files/inter-latin-500-normal.woff")),
  readFile(join(root, "node_modules/@fontsource/inter/files/inter-latin-600-normal.woff")),
  readFile(join(root, "node_modules/@fontsource/inter/files/inter-latin-700-normal.woff")),
  readFile(join(root, "node_modules/@fontsource/inter/files/inter-latin-800-normal.woff")),
]);
const iconSrc = `data:image/png;base64,${icon.toString("base64")}`;

function Folder() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24">
      <path
        d="M3.5 7A1.5 1.5 0 0 1 5 5.5h4.2l2 2H19A1.5 1.5 0 0 1 20.5 9v8.5A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5Z"
        fill="none"
        stroke="#e3a600"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const GLYPH = { fill: "none", stroke: "#8e8e93", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** The note toolbar: format, checklist, table, new note. */
function Toolbar() {
  return (
    <div style={{ position: "absolute", left: 256, top: 0, height: 48, display: "flex", alignItems: "center" }}>
      <div style={{ display: "flex", fontSize: 19, fontWeight: 600, color: "#8e8e93", marginRight: 26 }}>Aa</div>
      <svg width="22" height="22" viewBox="0 0 24 24" style={{ marginRight: 26 }}>
        <circle cx="5" cy="7" r="2" {...GLYPH} />
        <circle cx="5" cy="17" r="2" {...GLYPH} />
        <path d="M10 7h10M10 17h10" {...GLYPH} />
      </svg>
      <svg width="22" height="22" viewBox="0 0 24 24" style={{ marginRight: 26 }}>
        <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" {...GLYPH} />
        <path d="M3.5 10h17M3.5 15h17M9.5 10v9.5M15 10v9.5" {...GLYPH} />
      </svg>
      <svg width="22" height="22" viewBox="0 0 24 24">
        <path d="M11 4.5H6.5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V13" {...GLYPH} />
        <path d="M17.5 3.8l2.7 2.7-8 8H9.5v-2.7z" {...GLYPH} />
      </svg>
    </div>
  );
}

function Check({ done }: { done: boolean }) {
  return done ? (
    <svg width="24" height="24" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="11" fill={YELLOW} />
      <path d="M7 12.4l3.3 3.3L17.2 8.8" fill="none" stroke="white" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ) : (
    <svg width="24" height="24" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="10.2" fill="none" stroke="#c7c7cc" strokeWidth="1.6" />
    </svg>
  );
}

export default function OpengraphImage() {
  const awesome = getAwesome();
  const items = awesome.categories.flatMap((category) => category.items);
  const [, lead = "", subject = awesome.title] = awesome.title.match(/^(awesome)\s+(.+)$/i) ?? [];
  // The fullest category goes in the mock note.
  const featured = [...awesome.categories].sort((a, b) => b.items.length - a.items.length)[0];
  const chips = [
    `${awesome.count} picks`,
    `${awesome.categories.length} categories`,
    `${items.filter((item) => item.free).length} free`,
  ];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          overflow: "hidden",
          background: PAPER,
          color: INK,
          fontFamily: "Inter",
        }}
      >
        {/* Lined paper */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: 1200,
            height: 630,
            backgroundImage: `repeating-linear-gradient(to bottom, transparent 0px, transparent 41px, ${LINE} 41px, ${LINE} 42px)`,
          }}
        />
        {/* Margin rule */}
        <div style={{ position: "absolute", top: 0, left: 44, width: 2, height: 630, background: "rgba(255,120,90,0.25)" }} />
        {/* Warm glow behind the window */}
        <div
          style={{
            position: "absolute",
            left: 520,
            top: -120,
            width: 900,
            height: 900,
            borderRadius: 9999,
            backgroundImage:
              "radial-gradient(circle, rgba(255,204,0,0.7) 0%, rgba(255,184,40,0.3) 36%, rgba(255,204,0,0) 68%)",
          }}
        />

        {/* Left: brand + headline */}
        <div style={{ position: "absolute", left: 80, top: 58, width: 560, display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignItems: "center" }}>
            <img src={iconSrc} width={72} height={72} style={{ transform: "rotate(-8deg)" }} alt="" />
            <div style={{ marginLeft: 16, fontSize: 24, fontWeight: 600, color: MUTED }}>awesomeapplenotes.com</div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              marginTop: 34,
              fontSize: 92,
              fontWeight: 800,
              letterSpacing: -4,
              lineHeight: 1,
            }}
          >
            {lead && <div style={{ display: "flex" }}>{lead}</div>}
            <div style={{ display: "flex", marginTop: 8 }}>
              <div
                style={{
                  display: "flex",
                  paddingLeft: 6,
                  paddingRight: 10,
                  marginLeft: -6,
                  backgroundImage: `linear-gradient(to top, transparent 2%, ${YELLOW} 2%, ${YELLOW} 40%, transparent 40%)`,
                }}
              >
                {subject}
              </div>
            </div>
          </div>

          <div style={{ marginTop: 28, fontSize: 27, fontWeight: 500, color: MUTED, lineHeight: 1.38, maxWidth: 520 }}>
            {awesome.description}
          </div>

          <div style={{ display: "flex", marginTop: 32 }}>
            {chips.map((chip) => (
              <div
                key={chip}
                style={{
                  display: "flex",
                  alignItems: "center",
                  height: 44,
                  marginRight: 10,
                  padding: "0 20px",
                  borderRadius: 999,
                  background: "white",
                  border: `1.5px solid ${LINE}`,
                  boxShadow: "0 6px 16px -10px rgba(0,0,0,0.25)",
                  fontSize: 21,
                  fontWeight: 600,
                }}
              >
                {chip}
              </div>
            ))}
          </div>
        </div>

        {/* Right: a Notes window, built from the README */}
        <div
          style={{
            position: "absolute",
            left: 648,
            top: 96,
            width: 640,
            height: 480,
            display: "flex",
            flexDirection: "column",
            borderRadius: 22,
            overflow: "hidden",
            background: "white",
            border: "1px solid rgba(0,0,0,0.08)",
            boxShadow: "0 60px 90px -30px rgba(90,60,0,0.45), 0 20px 40px -20px rgba(0,0,0,0.25)",
            transform: "rotate(-4deg)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              position: "relative",
              height: 48,
              padding: "0 20px",
              background: "#f4f2ed",
              borderBottom: `1px solid ${LINE}`,
            }}
          >
            {["#ff5f57", "#febc2e", "#28c840"].map((color) => (
              <div key={color} style={{ width: 14, height: 14, borderRadius: 999, background: color, marginRight: 9 }} />
            ))}
            <Toolbar />
          </div>

          <div style={{ display: "flex", flex: 1 }}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                width: 226,
                padding: "18px 12px",
                background: "#f4f2ed",
                borderRight: `1px solid ${LINE}`,
              }}
            >
              <div style={{ display: "flex", padding: "0 10px 10px", fontSize: 14, fontWeight: 700, color: "#8e8e93" }}>
                iCloud
              </div>
              {awesome.categories.map((category) => {
                const selected = category.slug === featured.slug;
                return (
                  <div
                    key={category.slug}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      height: 38,
                      padding: "0 10px",
                      marginBottom: 2,
                      borderRadius: 9,
                      background: selected ? "rgba(255,204,0,0.38)" : "transparent",
                    }}
                  >
                    <Folder />
                    <div style={{ display: "flex", flex: 1, marginLeft: 9, fontSize: 16, fontWeight: 600 }}>
                      {category.title}
                    </div>
                    <div style={{ display: "flex", fontSize: 15, fontWeight: 500, color: "#8e8e93" }}>
                      {category.items.length}
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={{ display: "flex", flexDirection: "column", flex: 1, padding: "22px 30px" }}>
              <div style={{ display: "flex", justifyContent: "center", fontSize: 13, fontWeight: 500, color: "#a1a1a6" }}>
                {`${featured.items.length} picks`}
              </div>
              <div style={{ display: "flex", marginTop: 10, fontSize: 32, fontWeight: 800, letterSpacing: -1 }}>
                {featured.title}
              </div>
              <div style={{ display: "flex", flexDirection: "column", marginTop: 12 }}>
                {featured.items.slice(0, 8).map((item, index) => (
                  <div key={item.slug} style={{ display: "flex", alignItems: "center", height: 38 }}>
                    <Check done={index < 5} />
                    <div
                      style={{
                        display: "flex",
                        marginLeft: 12,
                        fontSize: 19,
                        fontWeight: 500,
                        color: index < 5 ? "#8e8e93" : INK,
                      }}
                    >
                      {item.name}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Inter", data: medium, weight: 500, style: "normal" },
        { name: "Inter", data: semibold, weight: 600, style: "normal" },
        { name: "Inter", data: bold, weight: 700, style: "normal" },
        { name: "Inter", data: extrabold, weight: 800, style: "normal" },
      ],
    },
  );
}
