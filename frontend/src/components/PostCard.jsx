import { useState } from "react";
import { likePost, createComment } from "../api";
import Comment from "./Comment";
import Avatar from "./Avatar";
import { timeAgo, countComments } from "../utils";

function PostCard({ post, onPostUpdate }) {
  const [postData, setPostData] = useState(post);
  const [liked, setLiked] = useState(false);
  const [showCommentForm, setShowCommentForm] = useState(false);
  const [commentUsername, setCommentUsername] = useState(() => localStorage.getItem("playto-name") || "");
  const [commentContent, setCommentContent] = useState("");
  const [liking, setLiking] = useState(false);
  const [commentError, setCommentError] = useState("");

  const handleLike = async () => {
    setLiking(true);
    try {
      const res = await likePost(postData.id, commentUsername.trim() || "Anonymous");
      setLiked(Boolean(res.data.liked));
      setPostData((p) => ({
        ...p,
        like_count: Math.max(0, p.like_count + (res.data.liked ? 1 : -1)),
      }));
    } catch (error) {
      console.error("Error liking post:", error);
    }
    setLiking(false);
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentContent.trim()) return;
    setCommentError("");
    try {
      await createComment(postData.id, commentContent.trim(), commentUsername.trim() || "Anonymous");
      if (commentUsername.trim()) localStorage.setItem("playto-name", commentUsername.trim());
      setCommentContent("");
      setShowCommentForm(false);
      if (onPostUpdate) await onPostUpdate();
    } catch (error) {
      console.error("Error adding comment:", error);
      setCommentError("Could not comment — please try again.");
    }
  };

  const totalComments = countComments(postData.comments || []);

  return (
    <article className="mb-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="mb-3 flex items-center gap-3">
        <Avatar name={postData.author} />
        <div className="leading-tight">
          <p className="font-bold">{postData.author}</p>
          <p className="text-xs text-slate-500">{timeAgo(postData.created_at)}</p>
        </div>
      </div>

      <p className="mb-4 whitespace-pre-wrap leading-relaxed text-slate-800">{postData.content}</p>

      <div className="mb-1 flex gap-2 border-t border-slate-100 pt-3">
        <button onClick={handleLike} disabled={liking} aria-pressed={liked}
          className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold transition disabled:opacity-50 ${liked ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"}`}>
          👍 {postData.like_count} {postData.like_count === 1 ? "Like" : "Likes"}
        </button>
        <button onClick={() => setShowCommentForm(!showCommentForm)} aria-expanded={showCommentForm}
          className="flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-sm font-semibold text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-700">
          💬 {totalComments} {totalComments === 1 ? "Comment" : "Comments"}
        </button>
      </div>

      {showCommentForm && (
        <form onSubmit={handleAddComment} className="mt-3 rounded-xl bg-slate-50 p-3">
          <input type="text" maxLength={60}
            className="mb-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            placeholder="Your name" value={commentUsername}
            onChange={(e) => setCommentUsername(e.target.value)} />
          <textarea maxLength={500}
            className="mb-2 w-full resize-y rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            placeholder="Write a comment…" value={commentContent}
            onChange={(e) => setCommentContent(e.target.value)} rows="2" />
          {commentError && <p className="mb-2 text-sm font-medium text-rose-600" role="alert">{commentError}</p>}
          <div className="flex gap-2">
            <button type="submit" disabled={!commentContent.trim()}
              className="rounded-full bg-indigo-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-40">Post comment</button>
            <button type="button" onClick={() => setShowCommentForm(false)}
              className="rounded-full bg-slate-200 px-4 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-300">Cancel</button>
          </div>
        </form>
      )}

      {totalComments > 0 && (
        <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
          {(postData.comments || []).map((c) => (
            <Comment key={c.id} comment={c} postId={postData.id} onCommentAdded={onPostUpdate} />
          ))}
        </div>
      )}
    </article>
  );
}
export default PostCard;
