import { useCallback, useEffect, useState } from "react";
import { fetchFeed, createPost } from "../api";
import PostCard from "./PostCard";
import Avatar from "./Avatar";

const MAX_LEN = 500;

export default function Feed() {
  const [posts, setPosts] = useState([]);
  const [username, setUsername] = useState(() => localStorage.getItem("playto-name") || "");
  const [content, setContent] = useState("");
  const [posting, setPosting] = useState(false);
  const [state, setState] = useState("loading"); // loading | ready | error
  const [formError, setFormError] = useState("");

  const loadFeed = useCallback(async () => {
    try {
      const res = await fetchFeed();
      setPosts(Array.isArray(res.data) ? res.data : []);
      setState("ready");
    } catch (error) {
      console.error("Error loading feed:", error);
      setState("error");
    }
  }, []);

  useEffect(() => { loadFeed(); }, [loadFeed]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim() || !username.trim()) {
      setFormError("Please enter your name and write something first.");
      return;
    }
    setFormError("");
    setPosting(true);
    try {
      await createPost(username.trim(), content.trim());
      localStorage.setItem("playto-name", username.trim());
      setContent("");
      await loadFeed();
    } catch (error) {
      console.error("Error creating post:", error);
      setFormError("Could not post — the server may be waking up. Please try again in a moment.");
    }
    setPosting(false);
  };

  return (
    <div className="mx-auto max-w-2xl">
      <form onSubmit={handleSubmit} className="fade-up mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-3">
          <Avatar name={username || "?"} />
          <div>
            <h2 className="font-bold leading-tight">Create a post</h2>
            <p className="text-xs text-slate-500">Share something with the community</p>
          </div>
        </div>
        <label className="sr-only" htmlFor="post-name">Your name</label>
        <input
          id="post-name" type="text" maxLength={60}
          className="mb-3 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100"
          placeholder="Your name" value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <label className="sr-only" htmlFor="post-content">Post content</label>
        <textarea
          id="post-content" maxLength={MAX_LEN}
          className="mb-2 w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100"
          placeholder="What's on your mind?" value={content}
          onChange={(e) => setContent(e.target.value)} rows="4"
        />
        {formError && <p className="mb-2 text-sm font-medium text-rose-600" role="alert">{formError}</p>}
        <div className="flex items-center justify-between">
          <span className={`text-xs ${content.length > MAX_LEN - 50 ? "font-semibold text-amber-600" : "text-slate-400"}`}>
            {content.length}/{MAX_LEN}
          </span>
          <button type="submit" disabled={posting || !content.trim() || !username.trim()}
            className="rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40">
            {posting ? "Posting…" : "Post"}
          </button>
        </div>
      </form>

      {state === "loading" && (
        <div className="space-y-4" aria-label="Loading feed">
          {[0, 1].map((i) => (
            <div key={i} className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5">
              <div className="mb-3 h-4 w-32 rounded bg-slate-200" />
              <div className="mb-2 h-3 w-full rounded bg-slate-100" />
              <div className="h-3 w-2/3 rounded bg-slate-100" />
            </div>
          ))}
          <p className="text-center text-xs text-slate-400">Loading feed… the free backend can take up to a minute to wake.</p>
        </div>
      )}

      {state === "error" && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
          <p className="mb-1 font-semibold text-rose-700">Couldn't load the feed</p>
          <p className="mb-4 text-sm text-rose-600">The backend may be asleep or offline. Give it a moment and retry.</p>
          <button onClick={() => { setState("loading"); loadFeed(); }}
            className="rounded-full bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700">Retry</button>
        </div>
      )}

      {state === "ready" && posts.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white/60 p-8 text-center">
          <p className="mb-1 text-2xl" aria-hidden="true">💬</p>
          <p className="font-semibold text-slate-700">No posts yet</p>
          <p className="text-sm text-slate-500">Be the first to start a discussion above.</p>
        </div>
      )}

      {state === "ready" && posts.map((post, i) => (
        <div key={post.id} className="fade-up" style={{ animationDelay: `${Math.min(i, 6) * 60}ms` }}>
          <PostCard post={post} onPostUpdate={loadFeed} />
        </div>
      ))}
    </div>
  );
}
