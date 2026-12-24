import PortfolioClient from "./PortfolioClient";

export default function HomePage() {
  return (
    <>
      <PortfolioClient />
      <noscript>
        <main style={{ padding: 24 }}>
          <h1>Kartik Gaikwad</h1>
          <p>Student developer in Pune, India. This portfolio needs JavaScript for its desktop.</p>
          <p>
            <a href="https://github.com/whatelsekartik">GitHub</a> ·{" "}
            <a href="https://www.linkedin.com/in/whatelsekartik/">LinkedIn</a> ·{" "}
            <a href="mailto:whatelsekartik@gmail.com">Email</a>
          </p>
        </main>
      </noscript>
    </>
  );
}
