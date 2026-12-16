export default function Home() {
  return (
    <main style={{ maxWidth: 36 * 16, margin: "0 auto", padding: "48px 20px" }}>
      <p style={{ color: "#e0a15a", fontSize: 13, margin: 0 }}>@edcpocketdumpdaily</p>
      <h1 style={{ fontSize: 28, lineHeight: 1.2, margin: "8px 0" }}>Account service</h1>
      <p style={{ lineHeight: 1.5 }}>
        The gear list stays on{" "}
        <a href="https://edcpocketdumpdaily.github.io/" style={{ color: "#e0a15a" }}>
          edcpocketdumpdaily.github.io
        </a>
        . This service stores saved gear, alert emails, and Amazon click counts.
      </p>
    </main>
  );
}
