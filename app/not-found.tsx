import { Logo, Go } from "./ui";
export default function Missing() {
  return (
    <main className="wrap space">
      <Logo />
      <h1>Page unavailable</h1>
      <p>Check the address or browse the service directory.</p>
      <Go to="/services/">Explore services</Go>
    </main>
  );
}
