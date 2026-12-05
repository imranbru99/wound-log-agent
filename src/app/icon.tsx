import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 32,
          height: 32,
          background: "#ffffff",
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
          borderRadius: 8,
          paddingBottom: 8,
        }}
      >
        <div style={{ width: 22, height: 4, background: "#c4785a", borderRadius: 99, display: "flex" }} />
      </div>
    ),
    size,
  );
}
