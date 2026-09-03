import { ImageResponse } from "next/og";

export const size = { width: 512, height: 512 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#6AA99E",
          borderRadius: "22%",
        }}
      >
        <div
          style={{
            fontSize: 280,
            color: "white",
            fontWeight: 700,
            display: "flex",
          }}
        >
          €
        </div>
      </div>
    ),
    { ...size }
  );
}
