import { useState, useRef, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useUser } from "../context/userContext";
import { decryptField, encryptField } from "../utils/crypto";
import { toast } from "react-toastify";
import axios from "axios";

const DEFAULT_IMAGE = "/no-image.png";
const API_URL = process.env.REACT_APP_API_URL;

const DEFAULT_AI_MODELS = [
  { id: "gemini-3.6-flash", name: "Gemini 3.6 Flash", badge: "⚡ Recommended" },
  { id: "gemini-3.7-flash", name: "Gemini 3.7 Flash", badge: "🚀 Next-Gen" },
  { id: "gemini-3.5-flash", name: "Gemini 3.5 Flash", badge: "🪶 Fast" },
];

// Edit post page supporting content revisions, category switching, and media updates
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
  const [isSaving, setIsSaving] = useState(false);
  const [isEdited, setIsEdited] = useState(false);
  const [topic, setTopic] = useState("General");
  const [newCategory, setNewCategory] = useState(null);

  const [summary, setSummary] = useState("");
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState("");
  const [readingTime, setReadingTime] = useState("");
  const [selectedModel, setSelectedModel] = useState("gemini-3.6-flash");
  const [aiModels, setAiModels] = useState(DEFAULT_AI_MODELS);
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);

  const initialDataRef = useRef({ body: "", image: null, summary: "", tags: [] });
  const fileInputRef = useRef(null);

  useEffect(() => {
    axios
      .get(`${API_URL}/api/posts/ai-models`)
      .then((res) => {
        if (res.data && res.data.length > 0) setAiModels(res.data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const fetchAndDecryptPost = async () => {
      try {
        const token = sessionStorage.getItem("token");
        const res = await axios.get(`${API_URL}/api/posts/${id}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        const postData = res.data.post;
        const userKey = sessionStorage.getItem("userKey");
        setPreviewImage(
          postData.image
            ? postData.image.startsWith("http")
              ? postData.image
              : `${API_URL}${postData.image}`
            : null
        );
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

        setSummary(postData.summary || "");
        setTags(postData.tags || []);
        setReadingTime(postData.readingTime || "");
        setSelectedModel(postData.aiModel || "gemini-3.6-flash");

        initialDataRef.current = {
          body: postData.body,
          image: postData.image,
          summary: postData.summary || "",
          tags: postData.tags || [],
        };

        setPost(postData);
        setNewCategory(null);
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
    setSummary(initialDataRef.current.summary);
    setTags(initialDataRef.current.tags);
    setPreviewImage(
      initialDataRef.current.image
        ? initialDataRef.current.image.startsWith("http")
          ? initialDataRef.current.image
          : `${API_URL}${initialDataRef.current.image}`
        : null
    );
    setImage(null);
    setRemoveImage(false);
    setNewCategory(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    setIsChanged(false);
    toast.info("Changes reverted");
  };

  const handleCategoryChange = (cat) => {
    if (cat === post.category) {
      setNewCategory(null);
    } else {
      setNewCategory(cat);
      triggerChanged();
    }
  };

  const handleGenerateAi = async () => {
    if (!body.trim() || body.trim().length < 20) {
      return toast.warning("Please write some content before generating AI tags & summary.");
    }
    const token = sessionStorage.getItem("token");
    if (!token) return;

    setIsGeneratingAi(true);
    try {
      const res = await axios.post(
        `${API_URL}/api/posts/ai-assist`,
        { title, body, modelName: selectedModel },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setSummary(res.data.summary || "");
      setTags(res.data.tags || []);
      setReadingTime(res.data.readingTime || "");
      triggerChanged();
      toast.success("✨ AI summary & tags updated!");
    } catch (err) {
      console.error("AI Generation error:", err);
      toast.error(err.response?.data?.message || "Failed to generate AI insights.");
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const handleAddTag = (e) => {
    e.preventDefault();
    if (!tagInput.trim()) return;
    let formatted = tagInput.trim();
    if (!formatted.startsWith("#")) formatted = `#${formatted}`;
    if (!tags.includes(formatted)) {
      setTags([...tags, formatted]);
      triggerChanged();
    }
    setTagInput("");
  };

  const handleRemoveTag = (indexToRemove) => {
    setTags(tags.filter((_, idx) => idx !== indexToRemove));
    triggerChanged();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!window.confirm("Are you sure you want to save the changes?")) return;
    setIsSaving(true);
    const token = sessionStorage.getItem("token");
    const userKey = sessionStorage.getItem("userKey");

    const effectiveCategory = newCategory || post.category;
    const oldCategory = post.category;

    try {
      let imageKey = undefined;

      if (image) {
        const presignedRes = await axios.get(`${API_URL}/api/posts/presigned-url`, {
          params: { fileName: image.name, fileType: image.type },
          headers: { Authorization: `Bearer ${token}` },
        });

        const { uploadUrl, key } = presignedRes.data;

        await axios.put(uploadUrl, image, {
          headers: { "Content-Type": image.type || "application/octet-stream" },
        });

        imageKey = key;
      }

      const payload = {
        summary,
        tags,
        readingTime,
        aiModel: selectedModel,
      };

      if (newCategory && newCategory !== oldCategory) {
        payload.category = newCategory;

        if (oldCategory === "public" && newCategory !== "public") {
          payload.title = encryptField(title, userKey);
          payload.body = encryptField(body, userKey);
          payload.topic = encryptField(topic, userKey);
        } else if (oldCategory !== "public" && newCategory === "public") {
          payload.title = title;
          payload.body = body;
          payload.topic = topic;
        } else {
          payload.body = encryptField(body, userKey);
        }
      } else {
        let submissionBody = body;
        if (effectiveCategory !== "public" && userKey) {
          submissionBody = encryptField(body, userKey);
        }
        payload.body = submissionBody;
      }

      if (imageKey) payload.image = imageKey;
      else if (removeImage) payload.removeImage = true;

      await axios.put(`${API_URL}/api/posts/${post._id}`, payload, {
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      });
      toast.success("Post updated successfully!");
      setIsEdited(true);
      navigate(`/mypost/${post._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update post");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto mt-20 px-4 space-y-4">
        <div className="skeleton h-8 w-48" />
        <div className="skeleton h-12 w-full" />
        <div className="skeleton h-64 w-full" />
      </div>
    );
  }
  if (!post) return <p className="pt-20 text-center text-gray-500 dark:text-gray-400">Post not found</p>;
  if (!currentUser) return <p className="pt-20 text-center text-gray-500 dark:text-gray-400">Login first</p>;

  const effectiveCategory = newCategory || post.category;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-20 pb-12 px-4">
      <div className="max-w-3xl mx-auto bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 sm:p-8 animate-fade-in-up">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Title</label>
              <input
                type="text"
                value={title}
                disabled
                className="w-full bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl px-4 py-3 text-gray-500 dark:text-gray-400 cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Topic</label>
              <input
                type="text"
                value={topic}
                disabled
                className="w-full bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl px-4 py-3 text-gray-500 dark:text-gray-400 cursor-not-allowed"
              />
            </div>
            <div className="flex items-center gap-3">
              <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                effectiveCategory === "public"
                  ? "bg-teal-100 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400"
                  : effectiveCategory === "private"
                  ? "bg-pink-100 dark:bg-pink-900/30 text-pink-600 dark:text-pink-400"
                  : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400"
              }`}>
                {effectiveCategory}
              </span>
              {newCategory && (
                <span className="text-xs text-amber-500 font-medium">← changing from {post.category}</span>
              )}
              {isEdited && (
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400">
                  Edited
                </span>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Publication Status</label>
              <div className="flex gap-2">
                {["public", "private", "draft"].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleCategoryChange(cat)}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
                      effectiveCategory === cat
                        ? cat === "public"
                          ? "bg-teal-500 text-white"
                          : cat === "private"
                          ? "bg-pink-500 text-white"
                          : "bg-gray-500 text-white"
                        : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                    }`}
                  >
                    {cat === "private" ? "🔒 " : cat === "draft" ? "📝 " : "✨ "}{cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {previewImage && (
            <div className="space-y-2">
              <img
                src={previewImage || DEFAULT_IMAGE}
                alt="Preview"
                className="rounded-xl w-full object-cover max-h-[400px]"
              />
              <button
                type="button"
                onClick={handleRemoveImage}
                className="px-4 py-1.5 text-sm bg-red-600 hover:bg-red-700 text-white rounded-xl transition-colors"
              >
                Remove Image
              </button>
            </div>
          )}

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Content</label>
              <div className="flex items-center gap-2">
                <select
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  className="text-xs font-medium bg-teal-50 dark:bg-gray-700 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-700/60 rounded-xl px-2.5 py-1 focus:outline-none"
                >
                  {aiModels.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.badge ? `${m.badge} ${m.name}` : m.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleGenerateAi}
                  disabled={isGeneratingAi}
                  className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-xl bg-gradient-to-r from-teal-500 to-indigo-600 text-white hover:opacity-95 shadow-sm transition-all transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
                >
                  {isGeneratingAi ? "Analyzing..." : "✨ Regenerate AI Insights"}
                </button>
              </div>
            </div>
            <textarea
              className="w-full border border-gray-200 dark:border-gray-600 rounded-xl p-4 text-gray-900 dark:text-gray-100 leading-7 whitespace-pre-wrap bg-gray-50 dark:bg-gray-700 transition-all duration-200"
              rows="9"
              value={body}
              onChange={handleBodyChange}
              placeholder="Write your post content here..."
            />
          </div>

          {(summary || tags.length > 0) && (
            <div className="p-4 rounded-2xl bg-gradient-to-br from-teal-50/80 to-indigo-50/80 dark:from-gray-800/90 dark:to-gray-750/90 border border-teal-200/80 dark:border-teal-700/50 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300">
                  ✨ AI Summary & Context Tags
                </span>
                {readingTime && (
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white dark:bg-gray-700 text-gray-600 dark:text-gray-300 shadow-sm border border-gray-200/60 dark:border-gray-600">
                    ⏱️ {readingTime}
                  </span>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                  AI Summary
                </label>
                <textarea
                  rows="2"
                  value={summary}
                  onChange={(e) => {
                    setSummary(e.target.value);
                    triggerChanged();
                  }}
                  className="w-full text-xs sm:text-sm p-2.5 rounded-xl border border-teal-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 focus:ring-1 focus:ring-teal-500"
                  placeholder="AI summary..."
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1.5">
                  Contextual Tags
                </label>
                <div className="flex flex-wrap gap-1.5 items-center">
                  {tags.map((t, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white dark:bg-gray-700 text-teal-700 dark:text-teal-300 border border-teal-200/80 dark:border-teal-700/60 shadow-sm"
                    >
                      {t}
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(idx)}
                        className="hover:text-red-500 transition-colors text-xs font-bold"
                      >
                        ✕
                      </button>
                    </span>
                  ))}
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    placeholder="+ Add tag..."
                    className="text-xs px-2.5 py-1 rounded-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 focus:outline-none focus:border-teal-500"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddTag(e);
                      }
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              {previewImage ? "Replace Image (Direct S3 Upload)" : "Add Image (Direct S3 Upload)"}
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              ref={fileInputRef}
              className="block w-full text-sm text-gray-500 dark:text-gray-300
                file:mr-4 file:py-2.5 file:px-4
                file:rounded-xl file:border-0
                file:text-sm file:font-semibold
                file:bg-teal-50 dark:file:bg-gray-600
                file:text-teal-700 dark:file:text-teal-300
                hover:file:bg-teal-100 dark:hover:file:bg-gray-500
                file:transition-colors file:cursor-pointer"
            />
          </div>

          <div className="flex items-center gap-3 pt-4 flex-wrap">
            <button
              type="submit"
              disabled={!isChanged || isSaving}
              className={`px-6 py-3 rounded-xl text-white font-semibold transition-all duration-200 ${
                isChanged
                  ? "bg-teal-500 hover:bg-teal-600 transform hover:scale-[1.02] active:scale-[0.98]"
                  : "bg-gray-300 dark:bg-gray-600 cursor-not-allowed"
              }`}
            >
              {isSaving ? "Saving..." : "Save Changes"}
            </button>
            {isChanged && (
              <button
                type="button"
                onClick={handleRevert}
                className="px-6 py-3 rounded-xl border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 font-medium transition-colors"
              >
                Revert All
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate(`/mypost/${post._id}`)}
              className="px-6 py-3 rounded-xl border border-gray-200 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 font-medium transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditPost;
