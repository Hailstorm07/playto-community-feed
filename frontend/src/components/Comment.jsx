import { useState } from "react";
import { createComment, likeComment } from "../api";
import Avatar from "./Avatar";
import { timeAgo } from "../utils";

function Comment({ comment, postId, onCommentAdded }) {
  const [commentData, setCommentData] = useState(comment);
  const [liked, setLiked] = useState(false);
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyUsername, setReplyUsername] = useState(() => localStorage.getItem("playto-name") || "");
  const [replyContent, setReplyContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [liking, setLiking] = useState(false);

  const handleLike = async () => {
    setLiking(true);
    try {
      const res = await likeComment(commentData.id, replyUsername.trim() || "Anonymous");
      setLiked(Boolean(res.data.liked));
      setCommentData((c) => ({
        ...c,
        like_count: Math.max(0, (c.like_count || 0) + (res.data.liked ? 1 : -1)),
      }));
    } catch (error) {
      console.error("Error liking comment:", error);
    }
    setLiking(false);
  };

  const handleReply = async (e) => {
    e.preventDefault();
    if (!replyContent.trim()) return;
    setSubmitting(true);
    try {
      await createComment(postId, replyContent.trim(), replyUsername.trim() || "Anonymous", commentData.id);
      if (replyUsername.trim()) localStorage.setItem("playto-name", replyUsername.trim());
      setReplyContent("");
      setShowReplyForm(false);
      if (onCommentAdded) await onCommentAdded();
    } catch (error) {
      console.error("Error replying to comment:", error);
    }
    setSubmitting(false);
  };

  return (
    <div className="flex gap-2.5">
      <Avatar name={commentData.author} size="h-8 w-8 text-xs" />
      <div className="min-w-0 flex-1">
        <div className="rounded-2xl rounded-tl-md bg-slate-50 px-3.5 py-2.5">
          <p className="text-sm">
            <span className="font-bold text-slate-800">{commentData.author}</span>{" "}
            <span className="text-xs text-slate-400">· {timeAgo(commentData.created_at)}</span>
          </p>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700">{commentData.content}</p>
        </div>
        <div className="mt-1 flex items-center gap-3 px-1">
          <button onClick={handleLike} disabled={liking} aria-pressed={liked}
            className={`text-xs font-semibold disabled:opacity-50 ${liked ? "text-indigo-700" : "text-slate-500 hover:text-indigo-700"}`}>
            👍 {commentData.like_count || 0}
          </button>
          <button onClick={() => setShowReplyForm(!showReplyForm)} aria-expanded={showReplyForm}
            className="text-xs font-semibold text-slate-500 hover:text-indigo-700">Reply</button>
        </div>

        {showReplyForm && (
          <form onSubmit={handleReply} className="mt-2 rounded-xl bg-slate-50 p-3">
            <input type="text" maxLength={60}
              className="mb-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              placeholder="Your name" value={replyUsername}
              onChange={(e) => setReplyUsername(e.target.value)} />
            <textarea maxLength={500}
              className="mb-2 w-full resize-y rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              placeholder="Write a reply…" value={replyContent}
              onChange={(e) => setReplyContent(e.target.value)} rows="2" />
            <div className="flex gap-2">
              <button type="submit" disabled={submitting || !replyContent.trim()}
                className="rounded-full bg-indigo-600 px-3.5 py-1 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-40">
                {submitting ? "Replying…" : "Reply"}
              </button>
              <button type="button" onClick={() => setShowReplyForm(false)}
                className="rounded-full bg-slate-200 px-3.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-300">Cancel</button>
            </div>
          </form>
        )}

        {(commentData.replies || []).length > 0 && (
          <div className="mt-3 space-y-3 border-l-2 border-indigo-100 pl-3">
            {commentData.replies.map((reply) => (
              <Comment key={reply.id} comment={reply} postId={postId} onCommentAdded={onCommentAdded} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
export default Comment;
