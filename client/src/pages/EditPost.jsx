import { useState, useRef, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useUser } from "../context/userContext";
import { decryptField, encryptField } from "../utils/crypto";
import axios from "axios";

const DEFAULT_IMAGE = "/no-image.png";
const API_URL = process.env.REACT_APP_API_URL;

function EditPost() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useUser();

  const [post, setPost] = useState(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [image, setImage] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [isChanged, setIsChanged] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isEdited, setIsEdited] = useState(false);
  const [topic, setTopic] = useState("General");

  const initialDataRef = useRef({ body: "", image: null });
  const fileInputRef = useRef(null);

  useEffect(() => {
    const fetchAndDecryptPost = async () => {
      try {
        const token = sessionStorage.getItem("token");
        const res = await axios.get(`${API_URL}/api/posts/${id}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        const postData = res.data.post;
        const userKey = sessionStorage.getItem("userKey");
        setPreviewImage(postData.image ? `${API_URL}${postData.image}` : null);
        setIsEdited(postData.isEdited);
        if (postData.category !== "public" && userKey) {
          setTitle(decryptField(postData.title, userKey) || postData.title);
          setBody(decryptField(postData.body, userKey) || postData.body);
          setTopic(decryptField(postData.topic, userKey) || "General");
        } else {
          setTitle(postData.title);
          setBody(postData.body);
          setTopic(postData.topic || "General");
        }
        initialDataRef.current = { body: postData.body, image: postData.image };
        setPost(postData);
        setIsLoading(false);
      } catch {
        setIsLoading(false);
      }
    };
    fetchAndDecryptPost();
  }, [id]);

  const triggerChanged = () => {
    if (!isChanged) setIsChanged(true);
  };

  const handleBodyChange = (e) => {
    setBody(e.target.value);
    triggerChanged();
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    setImage(file);
    setRemoveImage(false);
    triggerChanged();
    if (file) setPreviewImage(URL.createObjectURL(file));
  };

  const handleRemoveImage = () => {
    if (!window.confirm("Do you want to remove the image?")) return;
    setRemoveImage(true);
    setImage(null);
    setPreviewImage(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    triggerChanged();
  };

  const handleRevert = () => {
    if (!window.confirm("Are you sure you want to discard all changes?")) return;
    setBody(initialDataRef.current.body);
    setPreviewImage(initialDataRef.current.image ? `${API_URL}${initialDataRef.current.image}` : null);
    setImage(null);
    setRemoveImage(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
    setIsChanged(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!window.confirm("Are you sure you want to save the changes?")) return;
    const token = sessionStorage.getItem("token");
    const userKey = sessionStorage.getItem("userKey");
    let submissionBody = body;
    if (post.category !== "public" && userKey) {
      submissionBody = encryptField(body, userKey);
    }
    const formData = new FormData();
    formData.append("body", submissionBody);
    if (image) formData.append("image", image);
    else if (removeImage) formData.append("removeImage", "true");
    try {
      await axios.put(`${API_URL}/api/posts/${post._id}`, formData, {
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "multipart/form-data" },
      });
      alert("Post updated!");
      setIsEdited(true);
      navigate(`/mypost/${post._id}`);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update post");
    }
  };

  if (isLoading) return <p className="pt-20 text-center">Loading...</p>;
  if (!post) return <p className="pt-20 text-center">Post not found</p>;
  if (!currentUser) return <p className="pt-20 text-center">Login first</p>;

  return (
    <div className="max-w-2xl mx-auto mt-16 mb-20 pt-4 pb-8 px-4 sm:px-6 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 min-h-[100vh] border-indigo-400 border dark:border-0">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          <div>
            <label className="block font-semibold mb-1">Title</label>
            <input
              type="text"
              value={title}
              disabled
              className="w-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded px-3 py-2 text-gray-700 dark:text-gray-100"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Topic</label>
            <input
              type="text"
              value={topic}
              disabled
              className="w-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded px-3 py-2 text-gray-700 dark:text-gray-100"
            />
          </div>
          <div className="text-gray-500 dark:text-gray-400 flex flex-wrap items-center gap-2">
            <span className="uppercase font-bold">{post.category}</span>
            {isEdited && <span>(Edited)</span>}
          </div>
        </div>
        <p className="text-lg italic font-semibold text-gray-600 dark:text-gray-300">
          Please mention the update in the blog (if any)
        </p>
        {previewImage && (
          <div className="space-y-2">
            <img
              src={previewImage || DEFAULT_IMAGE}
              alt="Preview"
              className="rounded-lg w-full object-cover max-h-[400px]"
            />
            <button
              type="button"
              onClick={handleRemoveImage}
              className="px-4 py-1 text-sm bg-red-600 hover:bg-red-700 text-white rounded"
            >
              Remove Image
            </button>
          </div>
        )}
        <textarea
          className="w-full border border-gray-300 dark:border-gray-600 rounded p-3 text-gray-800 dark:text-gray-100 leading-7 whitespace-pre-wrap bg-white dark:bg-gray-700"
          rows="10"
          value={body}
          onChange={handleBodyChange}
          placeholder="Write your post content here..."
        />
        <div>
          <label className="block font-medium mb-1">
            {previewImage ? "Replace Image" : "Add Image (optional)"}
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            ref={fileInputRef}
            className="block w-full text-sm text-gray-500 dark:text-gray-300
              file:mr-4 file:py-2 file:px-4
              file:rounded file:border-0
              file:text-sm file:font-semibold
              file:bg-indigo-50 dark:file:bg-gray-600
              file:text-indigo-700 dark:file:text-indigo-300
              hover:file:bg-indigo-100 dark:hover:file:bg-gray-500"
          />
        </div>
        <div className="flex items-center gap-4 pt-4 flex-wrap">
          <button
            type="submit"
            className={`px-4 py-2 rounded text-white ${
              isChanged
                ? "bg-indigo-600 hover:bg-indigo-700"
                : "bg-gray-400 cursor-not-allowed"
            }`}
            disabled={!isChanged}
          >
            Save Changes
          </button>
          {isChanged && (
            <button
              type="button"
              onClick={handleRevert}
              className="px-4 py-2 rounded border border-gray-400 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600"
            >
              Revert All Changes
            </button>
          )}
          <button
            type="button"
            onClick={() => navigate(`/post/${post._id}`)}
            className="px-4 py-2 rounded border border-gray-300 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export default EditPost;
