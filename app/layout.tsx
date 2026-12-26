import "./style.css";
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <head>
        <link rel="icon" href="/icon.png" />
        {[
          "manrope-normal",
          "cormorant-garamond-normal",
          "cormorant-garamond-italic",
        ].map((f) => (
          <link
            key={f}
            rel="preload"
            as="font"
            type="font/woff2"
            crossOrigin="anonymous"
            href={"/assets/" + f + ".woff2"}
          />
        ))}
      </head>
      <body>{children}</body>
    </html>
  );
}
export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};
