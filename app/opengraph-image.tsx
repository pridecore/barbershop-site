import { ImageResponse } from "next/og";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Blade Club — Kyiv";
export default function OG() {
  return new ImageResponse(
    (<div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: 70, background: "#0B0B0C", color: "#EDEDED" }}>
      <div style={{ fontSize: 170, fontWeight: 900, letterSpacing: -8, lineHeight: 0.9 }}>BLADE CLUB</div>
      <div style={{ fontSize: 34, marginTop: 24, color: "#C6FF3D" }}>KYIV · BARBERSHOP · BOOK ONLINE</div>
    </div>), size);
}
