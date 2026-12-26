import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#121110",
          borderRadius: 36,
        }}
      >
        <div
          style={{
            width: 136,
            height: 136,
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background:
              "radial-gradient(circle at 35% 30%, #EFE0BE 0%, #DFC48E 42%, #C9A96E 80%, #8E6F3A 100%)",
            border: "2px solid rgba(250, 246, 240, 0.35)",
          }}
        >
          <span
            style={{
              fontSize: 78,
              fontFamily: "Georgia, serif",
              fontWeight: 700,
              color: "#121110",
              lineHeight: 1,
            }}
          >
            V
          </span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
