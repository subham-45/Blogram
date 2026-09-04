import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useUser } from "../context/userContext";
import { decryptField, encryptField } from "../utils/crypto";
import { toast } from "react-toastify";
import axios from "axios";
import socket from "../socket";

const DEFAULT_IMAGE = "/no-image.png";
const API_URL = process.env.REACT_APP_API_URL;

// Author post view page with edit, status transition, and delete capabilities
function MyPostPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useUser();
  const [post, setPost] = useState(null);
  const [votes, setVotes] = useState({ upvotes: 0, downvotes: 0 });
  const [loading, setLoading] = useState(true);
  const [changingStatus, setChangingStatus] = useState(false);

  useEffect(() => {
    const fetchAndDecryptPost = async () => {
      const token = sessionStorage.getItem("token");
      try {
        const res = await axios.get(`${API_URL}/api/posts/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        let postData = res.data.post;
        if (currentUser && currentUser._id !== postData.author._id) {
          navigate(`/post/${id}`, { replace: true });
          return;
        }
        const userKey = sessionStorage.getItem("userKey");
        if (postData.category !== "public" && userKey) {
          postData = {
            ...postData,
            title: decryptField(postData.title, userKey) || postData.title,
            body: decryptField(postData.body, userKey) || postData.body,
            topic: decryptField(postData.topic, userKey) || postData.topic,
          };
        }
        setPost(postData);
        setVotes({
          upvotes: postData.upvotes?.length || 0,
          downvotes: postData.downvotes?.length || 0,
        });
      } catch (err) {
        console.error("Error fetching post:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAndDecryptPost();
  }, [id, currentUser, navigate]);

  useEffect(() => {
    const handleVoteUpdate = ({ postId, upvotes, downvotes }) => {
      if (postId === id) {
        setVotes({ upvotes, downvotes });
      }
    };
    socket.on("vote-updated", handleVoteUpdate);
    return () => socket.off("vote-updated", handleVoteUpdate);
  }, [id]);

  const handleDelete = async () => {
    const token = sessionStorage.getItem("token");
    if (!token) return;
    const confirmDelete = window.confirm("Are you sure you want to delete this post?");
    if (!confirmDelete) return;
    try {
      await axios.delete(`${API_URL}/api/posts/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Post deleted successfully");
      navigate("/profile");
    } catch (err) {
      console.error("Delete failed:", err.response?.data?.message || err.message);
      toast.error("Failed to delete post");
    }
  };

  const handleChangeStatus = async (newCategory) => {
    if (!post || post.category === newCategory) return;
    const token = sessionStorage.getItem("token");
    const userKey = sessionStorage.getItem("userKey");
    if (!token || !userKey) return;

    const confirmMsg = `Change this post from "${post.category}" to "${newCategory}"?`;
    if (!window.confirm(confirmMsg)) return;

    setChangingStatus(true);
    try {
      const rawRes = await axios.get(`${API_URL}/api/posts/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const rawPost = rawRes.data.post;
      const oldCategory = rawPost.category;

      const payload = { category: newCategory };

      if (oldCategory === "public" && newCategory !== "public") {
        payload.title = encryptField(rawPost.title, userKey);
        payload.body  = encryptField(rawPost.body,  userKey);
        payload.topic = encryptField(rawPost.topic, userKey);
      } else if (oldCategory !== "public" && newCategory === "public") {
        payload.title = decryptField(rawPost.title, userKey) || rawPost.title;
        payload.body  = decryptField(rawPost.body,  userKey) || rawPost.body;
        payload.topic = decryptField(rawPost.topic, userKey) || rawPost.topic;
      }

      await axios.put(`${API_URL}/api/posts/${id}`, payload, {
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      });

      toast.success(`Post changed to ${newCategory}`);
      window.location.reload();
    } catch (err) {
      toast.error("Failed to change status");
      console.error(err);
    } finally {
      setChangingStatus(false);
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

  if (!post) {
    return (
      <div className="max-w-3xl mx-auto p-6 pt-24 text-center">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-12">
          <h2 className="text-2xl font-bold text-red-600 dark:text-red-400">Post not found</h2>
          <p className="text-gray-500 dark:text-gray-400 mt-2">This post may have been deleted.</p>
        </div>
      </div>
    );
  }

  const isAuthor = currentUser && currentUser._id === post.author?._id;
  const statusOptions = ["public", "private", "draft"].filter(s => s !== post.category);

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
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-3 gap-2">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              <Link to={`/dashboard/${post.author.username}`} className="hover:underline font-medium text-teal-600 dark:text-teal-400">
                {post.author.username}
              </Link>{" "}
              · {new Date(post.createdAt).toDateString()}
              {post.readingTime && (
                <span className="ml-2 font-medium text-gray-400 dark:text-gray-500">
                  · ⏱️ {post.readingTime}
                </span>
              )}
            </p>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-gray-100 mt-2 break-words">
            {post.title}
          </h1>

          <div className="flex items-center gap-2 mt-2">
            {post.category && (
              <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                post.category === "public"
                  ? "bg-teal-100 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400"
                  : post.category === "private"
                  ? "bg-pink-100 dark:bg-pink-900/30 text-pink-600 dark:text-pink-400"
                  : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400"
              }`}>
                {post.category === "private" ? "🔒 " : post.category === "draft" ? "📝 " : ""}{post.category}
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
                  className="px-3 py-1 rounded-full text-xs font-semibold bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 border border-teal-200/60 dark:border-teal-700/50"
                >
                  {t}
                </span>
              ))}
            </div>
          )}

          {post.category === "public" && (
            <div className="flex gap-4 mt-8 items-center pt-4 border-t border-gray-100 dark:border-gray-700">
              <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-semibold px-3 py-1.5 rounded-lg">
                ▲ {votes.upvotes}
              </div>
              <div className="flex items-center gap-1.5 text-red-600 dark:text-red-400 font-semibold px-3 py-1.5 rounded-lg">
                ▼ {votes.downvotes}
              </div>
              <span className="text-xs text-gray-400 ml-2">(You can't vote on your own post)</span>
            </div>
          )}

          {isAuthor && (
            <div className="mt-6 space-y-4">
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => navigate(`/edit/${post._id}`, { state: { post } })}
                  className="bg-amber-500 hover:bg-amber-600 text-white px-5 py-2.5 rounded-xl font-semibold transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
                >
                  ✏️ Edit
                </button>
                <button
                  onClick={handleDelete}
                  className="bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 rounded-xl font-semibold transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
                >
                  🗑️ Delete
                </button>
              </div>

              <div className="pt-4 border-t border-gray-100 dark:border-gray-700">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Change Status:</p>
                <div className="flex flex-wrap gap-2">
                  {statusOptions.map((status) => (
                    <button
                      key={status}
                      disabled={changingStatus}
                      onClick={() => handleChangeStatus(status)}
                      className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 disabled:opacity-50 ${
                        status === "public"
                          ? "bg-teal-500 hover:bg-teal-600 text-white"
                          : status === "private"
                          ? "bg-pink-500 hover:bg-pink-600 text-white"
                          : "bg-gray-500 hover:bg-gray-600 text-white"
                      }`}
                    >
                      {changingStatus ? "..." : `Move to ${status.charAt(0).toUpperCase() + status.slice(1)}`}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default MyPostPage;
