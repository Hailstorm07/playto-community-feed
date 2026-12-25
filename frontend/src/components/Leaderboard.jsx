import { useEffect, useState } from "react";
import { fetchLeaderboard } from "../api";
import Avatar from "./Avatar";

const MEDALS = ["🥇", "🥈", "🥉"];

function Leaderboard() {
  const [users, setUsers] = useState([]);
  const [state, setState] = useState("loading");

  useEffect(() => {
    fetchLeaderboard()
      .then((res) => { setUsers(Array.isArray(res.data) ? res.data : []); setState("ready"); })
      .catch((err) => { console.error(err); setState("error"); });
  }, []);

  return (
    <div className="fade-up rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="mb-1 font-bold">🔥 Top Users <span className="text-sm font-semibold text-slate-400">(24h)</span></h2>
      <p className="mb-4 text-xs text-slate-500">Ranked by karma earned in the last 24 hours</p>

      {state === "loading" && <p className="text-sm text-slate-400">Loading leaderboard…</p>}
      {state === "error" && <p className="text-sm text-slate-500">Leaderboard unavailable right now.</p>}
      {state === "ready" && users.length === 0 && (
        <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-500">
          No activity yet — like or post something to appear here.
        </p>
      )}

      <ol className="space-y-2">
        {users.map((u, idx) => (
          <li key={u.user__username} className="flex items-center gap-2.5 rounded-xl bg-slate-50 px-3 py-2">
            <span className="w-6 text-center text-sm" aria-hidden="true">{MEDALS[idx] || `${idx + 1}.`}</span>
            <Avatar name={u.user__username} size="h-8 w-8 text-xs" />
            <span className="min-w-0 flex-1 truncate text-sm font-semibold">{u.user__username}</span>
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">{u.total_karma} karma</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
export default Leaderboard;
