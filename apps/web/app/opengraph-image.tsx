import { ImageResponse } from "next/og"

import { site, stats } from "./_data/content"

export const alt = "PasuruanDev · Connect, Learn, and Grow"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default function LandingOpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "48px 56px",
        position: "relative",
        overflow: "hidden",
        backgroundColor: "#0a3a20",
        backgroundImage:
          "linear-gradient(145deg, #072c18 0%, #0a3a20 38%, #14632f 75%, #237429 100%)",
        color: "#ffffff",
        fontFamily: "sans-serif",
      }}
    >
      {/* Warm orange glow bottom-right */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          backgroundImage:
            "radial-gradient(circle at 95% 95%, rgba(249, 115, 22, 0.58), transparent 52%)",
        }}
      />
      {/* Lime glow top-left */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          backgroundImage:
            "radial-gradient(circle at 0% 0%, rgba(190, 242, 100, 0.25), transparent 46%)",
        }}
      />
      {/* Concentric rings top-right */}
      <svg
        width="460"
        height="460"
        viewBox="0 0 200 200"
        fill="none"
        stroke="white"
        strokeOpacity="0.14"
        style={{
          position: "absolute",
          top: -120,
          right: -100,
        }}
      >
        <circle cx="100" cy="100" r="22" strokeWidth="1.2" />
        <circle cx="100" cy="100" r="44" strokeWidth="1.2" />
        <circle cx="100" cy="100" r="66" strokeWidth="1.2" />
        <circle cx="100" cy="100" r="88" strokeWidth="1.2" />
      </svg>

      {/* Top bar: Brand logo + Location pill */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          position: "relative",
          width: "100%",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <svg width="46" height="46" viewBox="0 0 96 96" fill="none">
            <path
              d="M15.7046 43.4631L32.2511 33.9116L48.7957 43.4631L32.2511 53.0166V89.4302L15.7046 79.8767V43.4631Z"
              fill="#FF8A00"
            />
            <path
              d="M43.8848 58.7479L83.8347 33.9116V53.0166L43.8848 77.8529V58.7479Z"
              fill="#22C55E"
            />
            <path
              d="M43.8848 10.1095L83.8347 33.9115V53.0165L43.8848 29.2145V10.1095Z"
              fill="#16A34A"
            />
          </svg>
          <div
            style={{
              display: "flex",
              fontSize: "32px",
              fontWeight: 800,
              letterSpacing: "-0.02em",
              color: "#ffffff",
            }}
          >
            {site.name}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            borderRadius: "9999px",
            backgroundColor: "rgba(0, 0, 0, 0.28)",
            border: "1px solid rgba(255, 255, 255, 0.2)",
            padding: "10px 20px",
            fontSize: "14px",
            fontWeight: 700,
            letterSpacing: "0.14em",
            color: "rgba(255, 255, 255, 0.92)",
            textTransform: "uppercase",
          }}
        >
          Pasuruan · Jawa Timur
        </div>
      </div>

      {/* Center Hero Content */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          position: "relative",
          gap: "18px",
        }}
      >
        {/* Eyebrow */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            alignSelf: "flex-start",
            borderRadius: "9999px",
            backgroundColor: "rgba(255, 255, 255, 0.1)",
            border: "1px solid rgba(255, 255, 255, 0.2)",
            padding: "8px 18px",
            fontSize: "17px",
            fontWeight: 600,
            color: "#dcfce7",
          }}
        >
          <div
            style={{
              width: "9px",
              height: "9px",
              borderRadius: "9999px",
              backgroundColor: "#fb923c",
              display: "flex",
            }}
          />
          <span>Komunitas Developer & Pegiat Teknologi</span>
        </div>

        {/* Headline */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            fontSize: "66px",
            fontWeight: 800,
            lineHeight: 1.05,
            letterSpacing: "-0.03em",
            color: "#ffffff",
          }}
        >
          <span>Connect, </span>
          <span style={{ color: "#fb923c", marginLeft: "16px" }}>
            Learn, and Grow
          </span>
        </div>

        {/* Description */}
        <div
          style={{
            display: "flex",
            fontSize: "24px",
            lineHeight: 1.4,
            color: "rgba(255, 255, 255, 0.85)",
            maxWidth: "960px",
          }}
        >
          {site.description}
        </div>

        {/* Stats Row */}
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            gap: "16px",
            marginTop: "10px",
          }}
        >
          {stats.map((item) => (
            <div
              key={item.label}
              style={{
                display: "flex",
                flexDirection: "column",
                flex: 1,
                backgroundColor: "rgba(7, 34, 19, 0.56)",
                border: "1px solid rgba(255, 255, 255, 0.18)",
                borderRadius: "18px",
                padding: "16px 22px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  fontSize: "34px",
                  fontWeight: 800,
                  color: "#ffffff",
                  lineHeight: 1.1,
                }}
              >
                {item.value}
              </div>
              <div
                style={{
                  display: "flex",
                  fontSize: "15px",
                  fontWeight: 600,
                  color: "rgba(255, 255, 255, 0.72)",
                  marginTop: "4px",
                }}
              >
                {item.label.trim()}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          position: "relative",
          width: "100%",
          fontSize: "18px",
          color: "rgba(255, 255, 255, 0.78)",
        }}
      >
        <div style={{ display: "flex", fontWeight: 600 }}>pasuruandev.org</div>
        <div style={{ display: "flex", fontWeight: 500 }}>
          {site.tagline} · t.me/pasuruandev
        </div>
      </div>
    </div>,
    { ...size }
  )
}
