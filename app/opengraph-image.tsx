import { ImageResponse } from "next/og"

export const runtime = "edge"
export const alt = "CricCity — Cricket Stats, Insights & Fan Culture"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default function OGImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #1e3a5f 0%, #0f1f33 100%)",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
            marginBottom: "24px",
          }}
        >
          <div
            style={{
              fontSize: "72px",
              fontWeight: 800,
              color: "#ffffff",
              letterSpacing: "-2px",
            }}
          >
            CRICCITY
          </div>
        </div>
        <div
          style={{
            fontSize: "28px",
            color: "#94a3b8",
            maxWidth: "600px",
            textAlign: "center",
          }}
        >
          Cricket Stats, Insights &amp; Fan Culture
        </div>
        <div
          style={{
            fontSize: "18px",
            color: "#3b82f6",
            marginTop: "16px",
          }}
        >
          criccity.in
        </div>
      </div>
    ),
    { ...size }
  )
}
