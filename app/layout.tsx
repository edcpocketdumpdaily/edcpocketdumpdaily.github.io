import type { ReactNode } from "react";

export const metadata = {
  title: "EDC Pocket Dump Daily accounts",
  description: "Saved gear, alert emails, and click counts for the pocket dump storefront.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100dvh",
          background: "#101317",
          color: "#f4efe8",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        {children}
      </body>
    </html>
  );
}
