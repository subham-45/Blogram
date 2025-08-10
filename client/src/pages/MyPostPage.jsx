import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useUser } from "../context/userContext";
import { decryptField } from "../utils/crypto";
import axios from "axios";

const DEFAULT_IMAGE = "/no-image.png";
const API_URL = process.env.REACT_APP_API_URL;

function MyPostPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useUser();
  const [post, setPost] = useState(null);
  const [votes, setVotes] = useState({ upvotes: 0, downvotes: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAndDecryptPost = async () => {
      const token = sessionStorage.getItem("token");
      try {
        const res = await axios.get(`${API_URL}/api/posts/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        let postData = res.data.post;
        if (currentUser && currentUser._id !== postData.author._id) {
          navigate(`/post/${id}`);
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

  const handleDelete = async () => {
    const token = sessionStorage.getItem("token");
    if (!token) return;
    const confirmDelete = window.confirm("Are you sure you want to delete this post?");
    if (!confirmDelete) return;
    try {
      await axios.delete(`${API_URL}/api/posts/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("Post deleted successfully");
      navigate("/home");
    } catch (err) {
      console.error("Delete failed:", err.response?.data?.message || err.message);
      alert("Failed to delete post");
    }
  };

  if (loading) return <div className="text-center pt-20 text-gray-800 dark:text-gray-100">Loading...</div>;

  if (!post) {
    return (
      <div className="max-w-3xl dark:bg-gray-600 mx-auto p-6 pt-20">
        <center>
          <h2 className="text-2xl font-bold text-red-600 dark:text-red-400">Post not found</h2>
        </center>
      </div>
    );
  }

  const isAuthor = currentUser && currentUser._id === post.author?._id;

  return (
    <div className="w-full pt-20 dark:bg-gray-700">
      <div className="max-w-3xl mx-auto p-4 sm:p-6 mb-20 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 rounded-lg shadow">
        <img
          src={post.image ? `${API_URL}${post.image}` : DEFAULT_IMAGE}
          alt={post.title}
          className="rounded-lg mb-6 w-full object-cover max-h-[400px]"
        />

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-2 gap-2">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            <Link to={`/dashboard/${post.author.username}`} className="hover:underline">
              {post.author.username}
            </Link>{" "}
            · {new Date(post.createdAt).toDateString()}
          </p>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold mt-2 break-words">
          {post.title}{" "}
          {post.category && (
            <span className="text-sm sm:text-base uppercase text-gray-500 dark:text-gray-400 ml-2">
              {post.category}
            </span>
          )}
          {post.isEdited && (
            <span className="text-sm sm:text-base text-gray-500 dark:text-gray-400 ml-2">(Edited)</span>
          )}
        </h1>

        <p className="mt-4 leading-7 whitespace-pre-wrap break-words">{post.body}</p>

        <div className="flex gap-4 mt-6 items-center">
          <button
            onClick={() => alert("Can't upvote or downvote your own post")}
            className="text-green-600 dark:text-green-400 font-semibold hover:underline"
          >
            ▲ {votes.upvotes}
          </button>
          <button
            onClick={() => alert("Can't upvote or downvote your own post")}
            className="text-red-600 dark:text-red-400 font-semibold hover:underline"
          >
            ▼ {votes.downvotes}
          </button>
        </div>

        {isAuthor && (
          <div className="mt-6 flex flex-wrap gap-4">
            <button
              onClick={() => navigate(`/edit/${post._id}`, { state: { post } })}
              className="bg-yellow-500 text-white px-4 py-2 rounded hover:bg-yellow-600 transition"
            >
              Edit
            </button>
            <button
              onClick={handleDelete}
              className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition"
            >
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default MyPostPage;
