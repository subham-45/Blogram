import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useUser } from "../context/userContext";
import { toast } from "react-toastify";
import axios from "axios";
import socket from "../socket";

const DEFAULT_IMAGE = "/no-image.png";
const API_URL = process.env.REACT_APP_API_URL;

// Displays post details, real-time voting, AI summary card, and author interactions
function PostPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useUser();

  const [post, setPost] = useState(null);
  const [votes, setVotes] = useState({ upvotes: 0, downvotes: 0 });
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);

  useEffect(() => {
    const fetchPost = async () => {
      const token = sessionStorage.getItem("token");
      try {
        const res = await axios.get(`${API_URL}/api/posts/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const data = res.data;
        if (currentUser && currentUser._id === data.post.author._id) {
          navigate(`/mypost/${id}`, { replace: true });
          return;
        }

        setPost(data.post);
        setVotes({
          upvotes: data.post.upvotes.length || 0,
          downvotes: data.post.downvotes.length || 0,
        });
        setIsFollowing(data.isFollowing);
        socket.emit("join-user-room", data.post.author._id);
      } catch (err) {
        if (err.response?.status === 403) {
          setAccessDenied(true);
        }
        console.error("Error fetching post:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchPost();
  }, [id, currentUser, navigate]);

  useEffect(() => {
    const handleVoteUpdate = ({ postId, upvotes, downvotes }) => {
      if (postId === id) {
        setVotes({ upvotes, downvotes });
      }
    };

    const handlePostEdited = (updatedPost) => {
      if (updatedPost._id === id) {
        if (updatedPost.category !== "public") {
          setAccessDenied(true);
          setPost(null);
        } else {
          setPost(updatedPost);
        }
      }
    };

    const handlePostDeleted = (deletedId) => {
      if (deletedId === id) {
        setPost(null);
        toast.info("This post has been deleted by the author.");
      }
    };

    socket.on("vote-updated", handleVoteUpdate);
    socket.on("postEdited", handlePostEdited);
    socket.on("postDeleted", handlePostDeleted);

    return () => {
      socket.off("vote-updated", handleVoteUpdate);
      socket.off("postEdited", handlePostEdited);
      socket.off("postDeleted", handlePostDeleted);
    };
  }, [id]);

  // Submits upvote or downvote selection for the post
  const vote = async (type) => {
    const token = sessionStorage.getItem("token");
    if (!token) return toast.error("Login required to vote.");

    try {
      const res = await axios.patch(
        `${API_URL}/api/posts/vote/${id}`,
        { action: type },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );
      const data = res.data;
      setVotes({ upvotes: data.upvotes, downvotes: data.downvotes });
    } catch (err) {
      console.error(err.response?.data?.message || err.message);
    }
  };

  // Toggles follow status for the post author
  const toggleFollow = async () => {
    const token = sessionStorage.getItem("token");
    if (!token) return;
    try {
      const res = await axios.post(
        `${API_URL}/api/follow/${post.author.username}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const { isFollowing: newIsFollowing } = res.data;
      setIsFollowing(newIsFollowing);
      socket.emit("follow-toggle", {
        targetUserId: post.author._id,
        followerUserId: currentUser._id,
        action: newIsFollowing ? "follow" : "unfollow",
        delta: newIsFollowing ? 1 : -1,
      });
      toast.success(newIsFollowing ? `Following ${post.author.username}` : `Unfollowed ${post.author.username}`);
    } catch (err) {
      console.error("Follow/unfollow error:", err.response?.data?.message || err.message);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto mt-24 px-4 space-y-4">
        <div className="skeleton h-[300px] w-full rounded-2xl" />
        <div className="skeleton h-6 w-32" />
        <div className="skeleton h-10 w-3/4" />
        <div className="skeleton h-32 w-full" />
      </div>
    );
  }

  if (accessDenied) {
    return (
      <div className="max-w-3xl mx-auto p-6 pt-24 text-center">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-12">
          <p className="text-4xl mb-4">🔒</p>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">This post is private</h2>
          <p className="text-gray-500 dark:text-gray-400 mt-2">Only the author can view this post.</p>
          <button
            onClick={() => navigate("/all")}
            className="mt-6 px-6 py-2.5 bg-teal-500 hover:bg-teal-600 text-white rounded-xl font-semibold transition-colors"
          >
            Explore Other Posts
          </button>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="max-w-3xl mx-auto p-6 pt-24 text-center">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-12">
          <h2 className="text-2xl font-bold text-red-600 dark:text-red-400">Post not found</h2>
          <p className="text-gray-500 dark:text-gray-400 mt-2">This post may have been deleted or made private.</p>
          <button
            onClick={() => navigate("/all")}
            className="mt-6 px-6 py-2.5 bg-teal-500 hover:bg-teal-600 text-white rounded-xl font-semibold transition-colors"
          >
            Explore Other Posts
          </button>
        </div>
      </div>
    );
  }

  const isAuthor = currentUser && currentUser._id === post.author?._id;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-20 pb-12 px-4">
      <div className="max-w-3xl mx-auto bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden animate-fade-in-up">
        <img
          src={
            post.image
              ? post.image.startsWith("http")
                ? post.image
                : `${API_URL}${post.image}`
              : DEFAULT_IMAGE
          }
          alt={post.title}
          className="w-full object-cover max-h-[400px]"
        />

        <div className="p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-3 gap-3">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              <Link
                to={`/dashboard/${post.author.username}`}
                className="hover:underline font-medium text-teal-600 dark:text-teal-400"
              >
                {post.author.username}
              </Link>{" "}
              · {new Date(post.createdAt).toDateString()}
              {post.readingTime && (
                <span className="ml-2 font-medium text-gray-400 dark:text-gray-500">
                  · ⏱️ {post.readingTime}
                </span>
              )}
            </p>

            {!isAuthor && currentUser && (
              <button
                onClick={toggleFollow}
                className={`text-sm px-4 py-2 rounded-xl font-semibold transition-all duration-200 ${
                  isFollowing
                    ? "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                    : "bg-teal-500 text-white hover:bg-teal-600 transform hover:scale-[1.02]"
                }`}
              >
                {isFollowing ? "Following ✓" : "Follow"}
              </button>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-gray-100 mt-2 break-words">
            {post.title}
          </h1>

          <div className="flex items-center gap-2 mt-2">
            {post.category && (
              <span className="px-3 py-1 rounded-full text-xs font-bold uppercase bg-teal-100 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400">
                {post.category}
              </span>
            )}
            {post.topic && (
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                {post.topic}
              </span>
            )}
            {post.isEdited && (
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400">
                Edited
              </span>
            )}
          </div>

          {post.summary && (
            <div className="mt-5 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-teal-50/90 to-indigo-50/90 dark:from-gray-750 dark:to-gray-800 border border-teal-200/80 dark:border-teal-700/50 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <span className="flex h-2 w-2 rounded-full bg-teal-500 animate-pulse" />
                <span className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300">
                  ✨ AI Quick Take
                </span>
                {post.aiModel && (
                  <span className="text-[10px] text-gray-400 dark:text-gray-500 ml-auto">
                    {post.aiModel}
                  </span>
                )}
              </div>
              <p className="text-sm sm:text-base leading-relaxed text-gray-700 dark:text-gray-200 italic">
                "{post.summary}"
              </p>
            </div>
          )}

          <p className="mt-6 leading-7 whitespace-pre-wrap break-words text-gray-700 dark:text-gray-300">
            {post.body}
          </p>

          {post.tags && post.tags.length > 0 && (
            <div className="mt-8 pt-4 border-t border-gray-100 dark:border-gray-700 flex flex-wrap gap-2 items-center">
              <span className="text-xs font-semibold text-gray-400 dark:text-gray-500">Tags:</span>
              {post.tags.map((t, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 rounded-full text-xs font-semibold bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 border border-teal-200/60 dark:border-teal-700/50 hover:bg-teal-100 dark:hover:bg-teal-900/50 transition-colors"
                >
                  {t}
                </span>
              ))}
            </div>
          )}

          {post.category === "public" && (
            <div className="flex gap-3 mt-8 items-center pt-4 border-t border-gray-100 dark:border-gray-700">
              <button
                onClick={() => vote("upvote")}
                className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-semibold hover:bg-emerald-50 dark:hover:bg-emerald-900/20 px-4 py-2 rounded-xl transition-all duration-200"
              >
                ▲ {votes.upvotes}
              </button>
              <button
                onClick={() => vote("downvote")}
                className="flex items-center gap-1.5 text-red-600 dark:text-red-400 font-semibold hover:bg-red-50 dark:hover:bg-red-900/20 px-4 py-2 rounded-xl transition-all duration-200"
              >
                ▼ {votes.downvotes}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default PostPage;
