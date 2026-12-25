import Feed from "./components/Feed";
import Leaderboard from "./components/Leaderboard";

function App() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 via-slate-50 to-slate-100 text-slate-900">
      <header className="sticky top-0 z-10 border-b border-indigo-100 bg-white/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-lg font-extrabold text-white shadow-md shadow-indigo-200" aria-hidden="true">P</div>
          <div className="leading-tight">
            <h1 className="text-xl font-extrabold tracking-tight">
              PlayTo <span className="font-semibold text-indigo-600">Community Feed</span>
            </h1>
            <p className="text-xs text-slate-500">Threaded discussions, nested comments &amp; a karma leaderboard</p>
          </div>
          <span className="ml-auto hidden rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 sm:inline-block">Django · DRF · React</span>
        </div>
      </header>
      <main className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 py-6 md:grid-cols-3">
        <section className="md:col-span-2" aria-label="Community feed"><Feed /></section>
        <aside className="space-y-6" aria-label="Leaderboard and about">
          <Leaderboard />
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-500">How karma works</h2>
            <ul className="space-y-1.5 text-sm text-slate-600">
              <li>👍 A post like earns its author <strong className="text-slate-800">5 karma</strong></li>
              <li>💬 A comment like earns <strong className="text-slate-800">1 karma</strong></li>
              <li>🏆 Top 5 users of the last 24 hours are ranked</li>
            </ul>
          </div>
        </aside>
      </main>
      <footer className="mx-auto max-w-6xl px-4 pb-8 text-center text-xs text-slate-400">
        PlayTo Community Feed — built by Aniket Kumar · Nested comments load in 3 DB queries, not 51
      </footer>
    </div>
  );
}
export default App;
