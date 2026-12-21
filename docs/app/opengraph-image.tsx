import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { getAwesome } from "@/lib/site";

export const alt = "Awesome Apple Notes";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const icon = `data:image/png;base64,${await readFile(
  join(process.cwd(), "public", "notes-app-icon.png"),
  "base64",
)}`;

export default function OpengraphImage() {
  const awesome = getAwesome();
  const [, lead = "", subject = awesome.title] = awesome.title.match(/^(awesome)\s+(.+)$/i) ?? [];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 96px",
          background: "#f6f4ee",
          backgroundImage:
            "repeating-linear-gradient(to bottom, transparent 0px, transparent 51px, rgba(29,29,31,0.08) 51px, rgba(29,29,31,0.08) 52px)",
          color: "#1d1d1f",
          fontFamily: "sans-serif",
        }}
      >
        <img src={icon} width={132} height={132} style={{ transform: "rotate(-6deg)" }} alt="" />
        <div style={{ display: "flex", marginTop: 40, fontSize: 92, fontWeight: 700, letterSpacing: -3 }}>
          {lead && <span style={{ marginRight: 16 }}>{lead}</span>}
          <span
            style={{
              backgroundImage: "linear-gradient(to top, transparent 8%, #ffcc00 8%, #ffcc00 42%, transparent 42%)",
              padding: "0 6px",
            }}
          >
            {subject}
          </span>
        </div>
        <div style={{ marginTop: 20, fontSize: 34, color: "#6e6e73", maxWidth: 900, lineHeight: 1.35 }}>
          {awesome.description}
        </div>
        <div style={{ display: "flex", marginTop: 44, fontSize: 26, color: "#1d1d1f" }}>
          {`${awesome.count} picks · ${awesome.categories.length} categories · awesomeapplenotes.com`}
        </div>
      </div>
    ),
    size,
  );
}
