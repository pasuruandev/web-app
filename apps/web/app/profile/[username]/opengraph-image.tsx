import { notFound } from "next/navigation"
import { ImageResponse } from "next/og"

import { fetchPublicProfile } from "@/lib/public-profile"

export const alt = "Profil Anggota PasuruanDev"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

type Props = { params: Promise<{ username: string }> }

function getInitials(name: string) {
  const letters = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
  return letters.toUpperCase() || "?"
}

function truncate(text: string, max: number) {
  const clean = text.replace(/\s+/g, " ").trim()
  if (clean.length <= max) return clean
  return `${clean.slice(0, max - 3).trimEnd()}...`
}

const SATORI_IMAGE_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/gif",
])

async function toDataUrl(res: Response): Promise<string | null> {
  if (!res.ok) return null
  const type = res.headers.get("content-type")?.split(";")[0]?.trim()
  if (!type || !SATORI_IMAGE_TYPES.has(type)) return null
  const buffer = await res.arrayBuffer()
  if (buffer.byteLength === 0 || buffer.byteLength > 2 * 1024 * 1024) {
    return null
  }
  return `data:${type};base64,${Buffer.from(buffer).toString("base64")}`
}

/**
 * Fetch the member's avatar into a Satori-compatible data URI (PNG/JPEG/GIF).
 * WebP avatars (e.g. from S3) are transcoded via Next.js's local `/_next/image`
 * endpoint; any failure falls back to `null` so the banner renders initials.
 */
async function loadAvatarDataUrl(image: string | null): Promise<string | null> {
  if (!image) return null
  const url = image.replace(/=s\d+-c$/, "=s320-c")
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(4000),
      headers: { Accept: "image/png,image/jpeg,image/*" },
    })
    if (!res.ok) return null

    const type = res.headers.get("content-type")?.split(";")[0]?.trim()
    if (type && SATORI_IMAGE_TYPES.has(type)) {
      return toDataUrl(res)
    }

    if (type === "image/webp") {
      const port = process.env.PORT ?? "3010"
      const optimizedUrl = `http://127.0.0.1:${port}/_next/image?url=${encodeURIComponent(url)}&w=384&q=75`
      const converted = await fetch(optimizedUrl, {
        signal: AbortSignal.timeout(4000),
        headers: { Accept: "image/png,image/jpeg" },
      })
      return toDataUrl(converted)
    }

    return null
  } catch {
    return null
  }
}

export default async function ProfileOpenGraphImage({ params }: Props) {
  const { username } = await params
  const profile = await fetchPublicProfile(username)
  if (!profile) notFound()

  const avatarUrl = await loadAvatarDataUrl(profile.image)
  const levelLabel = profile.jobLevel
    ? `${profile.jobLevel.charAt(0).toUpperCase()}${profile.jobLevel.slice(1)} Level`
    : null
  const jobText = levelLabel
    ? `${profile.occupationName} · ${levelLabel}`
    : profile.occupationName
  const bio = profile.bio ? truncate(profile.bio, 125) : null
  const skills = profile.skills ?? []
  const visibleSkills = skills.slice(0, 4)
  const extraSkills = skills.length - visibleSkills.length

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "44px 52px",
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
            "radial-gradient(circle at 0% 0%, rgba(190, 242, 100, 0.24), transparent 46%)",
        }}
      />
      {/* Concentric rings top-right (matching ProfileCover) */}
      <svg
        width="420"
        height="420"
        viewBox="0 0 200 200"
        fill="none"
        stroke="white"
        strokeOpacity="0.14"
        style={{
          position: "absolute",
          top: -110,
          right: -95,
        }}
      >
        <circle cx="100" cy="100" r="22" strokeWidth="1.2" />
        <circle cx="100" cy="100" r="44" strokeWidth="1.2" />
        <circle cx="100" cy="100" r="66" strokeWidth="1.2" />
        <circle cx="100" cy="100" r="88" strokeWidth="1.2" />
      </svg>

      {/* Header: Brand logo + Member/Mentor pill */}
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
          <svg width="42" height="42" viewBox="0 0 96 96" fill="none">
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
              fontSize: "30px",
              fontWeight: 800,
              letterSpacing: "-0.02em",
              color: "#ffffff",
            }}
          >
            PasuruanDev
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          {profile.isMentor ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                borderRadius: "9999px",
                backgroundImage: "linear-gradient(135deg, #f59e0b, #ea580c)",
                padding: "9px 18px",
                fontSize: "15px",
                fontWeight: 700,
                letterSpacing: "0.08em",
                color: "#ffffff",
                textTransform: "uppercase",
              }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="#ffffff">
                <path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z" />
              </svg>
              <span>Mentor</span>
            </div>
          ) : null}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              borderRadius: "9999px",
              backgroundColor: "rgba(0, 0, 0, 0.28)",
              border: "1px solid rgba(255, 255, 255, 0.2)",
              padding: "9px 18px",
              fontSize: "14px",
              fontWeight: 700,
              letterSpacing: "0.14em",
              color: "rgba(255, 255, 255, 0.92)",
              textTransform: "uppercase",
            }}
          >
            Community Member
          </div>
        </div>
      </div>

      {/* Center Glass Card: Avatar + Identity + Badges + Bio + Skills */}
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          gap: "36px",
          position: "relative",
          backgroundColor: "rgba(7, 34, 19, 0.56)",
          border: "1px solid rgba(255, 255, 255, 0.18)",
          borderRadius: "28px",
          padding: "36px 40px",
        }}
      >
        {/* Avatar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "168px",
            height: "168px",
            borderRadius: "9999px",
            flexShrink: 0,
            overflow: "hidden",
            border: "4px solid rgba(255, 255, 255, 0.35)",
            backgroundImage: "linear-gradient(135deg, #16a34a, #f97316)",
            fontSize: "58px",
            fontWeight: 800,
            color: "#ffffff",
          }}
        >
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={profile.name}
              width={168}
              height={168}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />
          ) : (
            getInitials(profile.name)
          )}
        </div>

        {/* Member Details */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            minWidth: 0,
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: profile.name.length > 26 ? "40px" : "48px",
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: "-0.02em",
              color: "#ffffff",
            }}
          >
            {truncate(profile.name, 42)}
          </div>

          <div
            style={{
              display: "flex",
              fontSize: "24px",
              fontWeight: 700,
              color: "#fb923c",
              marginTop: "6px",
            }}
          >
            @{profile.username}
          </div>

          {/* Fact pills */}
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "10px",
              marginTop: "18px",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                borderRadius: "9999px",
                backgroundColor: "rgba(34, 197, 94, 0.24)",
                border: "1px solid rgba(134, 239, 172, 0.35)",
                padding: "7px 16px",
                fontSize: "17px",
                fontWeight: 700,
                color: "#dcfce7",
              }}
            >
              {truncate(jobText, 55)}
            </div>

            {profile.institution ? (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  borderRadius: "9999px",
                  backgroundColor: "rgba(255, 255, 255, 0.12)",
                  border: "1px solid rgba(255, 255, 255, 0.18)",
                  padding: "7px 16px",
                  fontSize: "17px",
                  fontWeight: 600,
                  color: "#f8fafc",
                }}
              >
                {truncate(profile.institution, 28)}
              </div>
            ) : null}

            <div
              style={{
                display: "flex",
                alignItems: "center",
                borderRadius: "9999px",
                backgroundColor: "rgba(255, 255, 255, 0.12)",
                border: "1px solid rgba(255, 255, 255, 0.18)",
                padding: "7px 16px",
                fontSize: "17px",
                fontWeight: 600,
                color: "#f8fafc",
              }}
            >
              {profile.regency}, {profile.province}
            </div>
          </div>

          {/* Bio or Skills */}
          {bio ? (
            <div
              style={{
                display: "flex",
                marginTop: "16px",
                fontSize: "20px",
                lineHeight: 1.4,
                color: "rgba(255, 255, 255, 0.85)",
              }}
            >
              “{bio}”
            </div>
          ) : null}

          {visibleSkills.length > 0 ? (
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "8px",
                marginTop: bio ? "14px" : "18px",
              }}
            >
              {visibleSkills.map((skill) => (
                <div
                  key={skill}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    borderRadius: "9999px",
                    backgroundColor: "rgba(249, 115, 22, 0.22)",
                    border: "1px solid rgba(251, 146, 60, 0.35)",
                    padding: "5px 13px",
                    fontSize: "15px",
                    fontWeight: 600,
                    color: "#ffedd5",
                  }}
                >
                  {skill}
                </div>
              ))}
              {extraSkills > 0 ? (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    borderRadius: "9999px",
                    backgroundColor: "rgba(255, 255, 255, 0.12)",
                    padding: "5px 13px",
                    fontSize: "15px",
                    fontWeight: 600,
                    color: "rgba(255, 255, 255, 0.85)",
                  }}
                >
                  +{extraSkills} lainnya
                </div>
              ) : null}
            </div>
          ) : null}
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
        <div style={{ display: "flex", fontWeight: 600 }}>
          pasuruandev.org/profile/{profile.username}
        </div>
        <div style={{ display: "flex", fontWeight: 500 }}>
          Anggota sejak {profile.joinedAt.slice(0, 4)} · Komunitas Developer
          Pasuruan
        </div>
      </div>
    </div>,
    { ...size }
  )
}
