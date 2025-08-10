import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useUser } from "../context/userContext";
import axios from "axios";
import socket from "../socket";

const DEFAULT_IMAGE = "/no-image.png";
const API_URL = process.env.REACT_APP_API_URL;

function PostPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useUser();

  const [post, setPost] = useState(null);
  const [votes, setVotes] = useState({ upvotes: 0, downvotes: 0 });
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPost = async () => {
      const token = sessionStorage.getItem("token");
      try {
        const res = await axios.get(`${API_URL}/api/posts/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const data = res.data;
        if (currentUser && currentUser._id === data.post.author._id) {
          navigate(`/mypost/${id}`);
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
        console.error("Error fetching post:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchPost();
  }, [id, currentUser, navigate]);

  const vote = async (type) => {
    const token = sessionStorage.getItem("token");
    if (!token) return alert("Login required to vote.");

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
    } catch (err) {
      console.error("Follow/unfollow error:", err.response?.data?.message || err.message);
    }
  };

  if (loading) {
    return (
      <div className="text-center pt-20 text-gray-800 dark:text-gray-100">
        Loading...
      </div>
    );
  }

  if (!post) {
    return (
      <div className="max-w-3xl dark:bg-gray-600 mx-auto p-6 pt-20">
        <center>
          <h2 className="text-2xl font-bold text-red-600 dark:text-red-400">
            Post not found
          </h2>
        </center>
      </div>
    );
  }

  const isAuthor = currentUser && currentUser._id === post.author?._id;

  return (
    <div className="pt-20 dark:bg-gray-700 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto mb-20 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 rounded-lg shadow-lg overflow-hidden">
        <img
          src={post.image ? `${API_URL}${post.image}` : DEFAULT_IMAGE}
          alt={post.title}
          className="w-full object-cover max-h-[400px]"
        />

        <div className="p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-2">
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-2 sm:mb-0">
              <Link
                to={`/dashboard/${post.author.username}`}
                className="hover:underline"
              >
                {post.author.username}
              </Link>{" "}
              · {new Date(post.createdAt).toDateString()}
            </p>

            {!isAuthor && currentUser && (
              <button
                onClick={toggleFollow}
                className={`text-sm px-3 py-1 rounded ${
                  isFollowing
                    ? "bg-gray-300 text-black dark:bg-gray-600 dark:text-white"
                    : "bg-indigo-600 text-white hover:bg-indigo-700"
                }`}
              >
                {isFollowing ? "Unfollow" : "Follow"}
              </button>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold mt-2 break-words">
            {post.title}{" "}
            {post.category && (
              <span className="text-base uppercase text-gray-500 dark:text-gray-400 ml-2">
                {post.category}
              </span>
            )}
            {post.isEdited && (
              <span className="text-base text-gray-500 dark:text-gray-400 ml-2">
                (Edited)
              </span>
            )}
          </h1>

          <p className="mt-4 leading-7 whitespace-pre-wrap break-words">
            {post.body}
          </p>

          <div className="flex gap-6 mt-6 items-center">
            <button
              onClick={() => vote("upvote")}
              className="text-green-600 dark:text-green-400 font-semibold hover:underline"
            >
              ▲ {votes.upvotes}
            </button>
            <button
              onClick={() => vote("downvote")}
              className="text-red-600 dark:text-red-400 font-semibold hover:underline"
            >
              ▼ {votes.downvotes}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PostPage;
