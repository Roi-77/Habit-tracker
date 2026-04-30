export function SplashScreen() {
  return (
    <main
      data-testid="splash-screen"
      className="flex min-h-screen items-center justify-center bg-emerald-950 px-6 text-white"
    >
      <section className="text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.28em] text-emerald-200">
          Daily progress
        </p>
        <h1 className="mt-3 text-4xl font-bold">Habit Tracker</h1>
      </section>
    </main>
  );
}