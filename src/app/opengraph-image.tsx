import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "DeltaFlow — workflow automation platform";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "88px",
          background: "linear-gradient(135deg, #07111f 0%, #102b43 55%, #155e75 100%)",
          color: "#f8fafc",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: 5, color: "#67e8f9" }}>WORKFLOW AUTOMATION</div>
        <div style={{ fontSize: 92, fontWeight: 800, marginTop: 28, letterSpacing: -4 }}>DeltaFlow</div>
        <div style={{ fontSize: 36, lineHeight: 1.35, marginTop: 24, maxWidth: 920, color: "#dbeafe" }}>
          Build, run, and manage automated workflows.
        </div>
        <div style={{ display: "flex", marginTop: 64, fontSize: 24, color: "#a5f3fc" }}>Design. Automate. Scale.</div>
      </div>
    ),
    { ...size },
  );
}
