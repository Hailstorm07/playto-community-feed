"""Seed clearly-labelled demo content so the public demo feed is never empty.

Idempotent: does nothing if any post already exists. Safe to run on every
deploy/restart (the free-tier filesystem is ephemeral, so the start command
runs migrate + seed_demo each boot).
"""
from django.contrib.auth.models import User
from django.core.management.base import BaseCommand

from core.models import Comment, KarmaEvent, Like, Post

DEMO_POSTS = [
    (
        "Aniket",
        "👋 Welcome to PlayTo Community Feed! This is a demo post. "
        "Try creating your own post above, comment on this one, or reply to a "
        "comment to see nested threads in action.",
    ),
    (
        "Aniket",
        "⚙️ How this feed is built: Django + DRF on the backend, React on the "
        "frontend. A post with 50 nested comments loads in just 3 database "
        "queries (not 51) using select_related + Prefetch. Likes are atomic "
        "transactions, so double-likes can't inflate karma.",
    ),
    (
        "Demo User",
        "🏆 Karma demo: liking a post gives its author 5 karma, liking a "
        "comment gives 1. The sidebar ranks the top 5 users from the last "
        "24 hours — like this post and watch the leaderboard change!",
    ),
]

DEMO_COMMENTS = [
    # (post index, author, content, parent comment index or None)
    (0, "Demo User", "Nested comments work — this is a top-level comment. Try replying to it!", None),
    (0, "Aniket", "And this is a reply to that comment. Threads can go as deep as you like.", 0),
    (1, "Demo User", "3 queries for 50 nested comments is the kind of optimisation interviewers love.", None),
]


class Command(BaseCommand):
    help = "Seed demo posts/comments/likes if the feed is empty"

    def handle(self, *args, **options):
        if Post.objects.exists():
            self.stdout.write("Posts already exist — skipping demo seed.")
            return

        users = {}
        def get_user(name):
            if name not in users:
                users[name], _ = User.objects.get_or_create(username=name)
            return users[name]

        posts = [
            Post.objects.create(author=get_user(author), content=content)
            for author, content in DEMO_POSTS
        ]

        comments = []
        for post_idx, author, content, parent_idx in DEMO_COMMENTS:
            comments.append(
                Comment.objects.create(
                    post=posts[post_idx],
                    author=get_user(author),
                    content=content,
                    parent=comments[parent_idx] if parent_idx is not None else None,
                )
            )

        # Demo likes so counts + the 24h leaderboard are alive on first load.
        like_plan = [
            # (liker, post or None, comment or None)
            ("Demo User", posts[0], None),
            ("Demo User", posts[1], None),
            ("Aniket", posts[2], None),
            ("Aniket", None, comments[0]),
            ("Demo User", None, comments[1]),
        ]
        for liker, post, comment in like_plan:
            Like.objects.create(user=get_user(liker), post=post, comment=comment)
            target = post.author if post else comment.author
            KarmaEvent.objects.create(user=target, points=5 if post else 1)

        self.stdout.write(
            self.style.SUCCESS(
                f"Seeded {len(posts)} demo posts, {len(comments)} comments, "
                f"{len(like_plan)} likes."
            )
        )
