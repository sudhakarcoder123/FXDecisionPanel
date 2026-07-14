import Dashboard from "@/components/Dashboard";

export default function HomePage() {
  return (
    <main className="main">
      <header className="site-header">
        <div>
          <h1>EUR/USD Decision Panel</h1>
          <p className="tagline">
            Should EUR/USD be moving higher, lower, or sideways based on macro conditions?
          </p>
        </div>
      </header>
      <Dashboard />
    </main>
  );
}
