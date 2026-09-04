import { useState, useEffect } from "react";
import { useUser } from "../context/userContext";
import { encryptField } from "../utils/crypto";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL;

const TOPICS = [
  "Art & Culture", "Business", "Education", "Finance", "Food",
  "Health & Lifestyle", "News", "Science", "Sports",
  "Technology", "Travel", "Web Dev", "Others",
];

const DEFAULT_AI_MODELS = [
  { id: "gemini-3.6-flash", name: "Gemini 3.6 Flash", badge: "⚡ Recommended" },
  { id: "gemini-3.7-flash", name: "Gemini 3.7 Flash", badge: "🚀 Next-Gen" },
  { id: "gemini-3.5-flash", name: "Gemini 3.5 Flash", badge: "🪶 Fast" },
];

// Create and publish blog posts with AI summarization and direct S3 uploads
function CreatePost() {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [topic, setTopic] = useState("Technology");
  const [customTopic, setCustomTopic] = useState("");
  const [loading, setLoading] = useState(false);

  const [summary, setSummary] = useState("");
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState("");
  const [readingTime, setReadingTime] = useState("");
  const [selectedModel, setSelectedModel] = useState("gemini-3.6-flash");
  const [aiModels, setAiModels] = useState(DEFAULT_AI_MODELS);
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [aiModelUsed, setAiModelUsed] = useState(null);

  const { user: currentUser } = useUser();
  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get(`${API_URL}/api/posts/ai-models`)
      .then((res) => {
        if (res.data && res.data.length > 0) setAiModels(res.data);
      })
      .catch(() => {});
  }, []);

  if (!currentUser) {
    return (
      <div className="max-w-md mx-auto px-4 pt-28 py-12 text-center">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Login first</h2>
          <p className="text-gray-500 dark:text-gray-400 mt-2">You need to be logged in to create posts.</p>
        </div>
      </div>
    );
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    setImage(file);
    if (file) setImagePreview(URL.createObjectURL(file));
  };

  const handleGenerateAi = async () => {
    if (!body.trim() || body.trim().length < 20) {
      return toast.warning("Please write at least a few sentences before generating AI tags & summary.");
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
      setAiModelUsed(res.data.modelUsed);
      toast.success("✨ AI summary & tags generated!");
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
    }
    setTagInput("");
  };

  const handleRemoveTag = (indexToRemove) => {
    setTags(tags.filter((_, idx) => idx !== indexToRemove));
  };

  const handleSubmit = async (e, category) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) {
      toast.error("Title and body are required");
      return;
    }
    const token = sessionStorage.getItem("token");
    if (!token) return;
    const userKey = sessionStorage.getItem("userKey");

    setLoading(true);

    try {
      let imageKey = null;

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
        category,
        title:
          category === "private" || category === "draft"
            ? encryptField(title, userKey)
            : title,
        body:
          category === "private" || category === "draft"
            ? encryptField(body, userKey)
            : body,
        topic:
          category === "private" || category === "draft"
            ? encryptField(topic, userKey)
            : topic === "Others"
            ? customTopic
            : topic,
        image: imageKey,
        summary,
        tags,
        readingTime,
        aiModel: aiModelUsed || selectedModel,
      };

      await axios.post(`${API_URL}/api/posts`, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const labels = { public: "published", private: "saved privately", draft: "saved as draft" };
      toast.success(`Post ${labels[category]}!`);
      navigate("/profile");
    } catch (err) {
      console.error("Post creation error:", err.response?.data?.message || err.message);
      toast.error(err.response?.data?.message || "Failed to create post.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-20 pb-12 px-4">
      <div className="max-w-3xl mx-auto bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 sm:p-8 animate-fade-in-up">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-6 border-b border-gray-100 dark:border-gray-700/60 gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-gray-100">
              Create New Story
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
              Draft or publish with AI-powered auto-tagging & summarization
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 whitespace-nowrap">AI Model:</span>
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="text-xs font-medium bg-teal-50 dark:bg-gray-700 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-700/60 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              {aiModels.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.badge ? `${m.badge} ${m.name}` : m.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <form className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Title</label>
            <input
              type="text"
              className="w-full border border-gray-200 dark:border-gray-600 rounded-xl px-4 py-3 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 transition-all duration-200"
              value={title}
              placeholder="Give your blog an engaging title..."
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Topic</label>
            <select
              className="w-full border border-gray-200 dark:border-gray-600 rounded-xl px-4 py-3 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 transition-all duration-200"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            >
              {TOPICS.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          {topic === "Others" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Custom Topic</label>
              <input
                type="text"
                className="w-full border border-gray-200 dark:border-gray-600 rounded-xl px-4 py-3 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 transition-all duration-200"
                value={customTopic}
                onChange={(e) => setCustomTopic(e.target.value)}
                placeholder="e.g. AI in Agriculture"
                required
              />
            </div>
          )}

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Content</label>
              <button
                type="button"
                onClick={handleGenerateAi}
                disabled={isGeneratingAi}
                className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl bg-gradient-to-r from-teal-500 to-indigo-600 text-white hover:opacity-95 shadow-sm transition-all transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 cursor-pointer"
              >
                {isGeneratingAi ? (
                  <>
                    <svg className="animate-spin h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    Analyzing with Gemini...
                  </>
                ) : (
                  <>✨ Auto-Summarize & Tag</>
                )}
              </button>
            </div>
            <textarea
              className="w-full border border-gray-200 dark:border-gray-600 rounded-xl px-4 py-3 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 leading-7 transition-all duration-200 font-sans"
              rows="9"
              value={body}
              placeholder="Write your story here... Once you write a few sentences, click 'Auto-Summarize & Tag' to generate AI insights!"
              onChange={(e) => setBody(e.target.value)}
              required
            />
          </div>

          {(summary || tags.length > 0) && (
            <div className="p-4 rounded-2xl bg-gradient-to-br from-teal-50/80 to-indigo-50/80 dark:from-gray-800/90 dark:to-gray-750/90 border border-teal-200/80 dark:border-teal-700/50 space-y-3.5 animate-fade-in">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="flex h-2 w-2 rounded-full bg-teal-500 animate-pulse" />
                  <span className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300">
                    ✨ AI Generated Insights
                  </span>
                </div>
                {readingTime && (
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white dark:bg-gray-700 text-gray-600 dark:text-gray-300 shadow-sm border border-gray-200/60 dark:border-gray-600">
                    ⏱️ {readingTime}
                  </span>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                  AI Summary / Quick Take (Editable)
                </label>
                <textarea
                  rows="2"
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className="w-full text-xs sm:text-sm p-2.5 rounded-xl border border-teal-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 leading-relaxed focus:ring-1 focus:ring-teal-500"
                  placeholder="AI-generated summary..."
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1.5">
                  Contextual Topic Tags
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

                  <div className="inline-flex items-center gap-1">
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
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Cover Image (Uploaded directly to S3)</label>
            {imagePreview && (
              <img src={imagePreview} alt="Preview" className="rounded-xl mb-3 w-full object-cover max-h-[300px]" />
            )}
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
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

          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <button
              onClick={(e) => handleSubmit(e, "public")}
              disabled={loading}
              className="flex-1 bg-teal-500 hover:bg-teal-600 disabled:bg-teal-400 text-white font-semibold py-3 rounded-xl transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
            >
              {loading ? "Publishing..." : "✨ Publish"}
            </button>
            <button
              onClick={(e) => handleSubmit(e, "draft")}
              disabled={loading}
              className="flex-1 bg-gray-500 hover:bg-gray-600 disabled:bg-gray-400 text-white font-semibold py-3 rounded-xl transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
            >
              📝 Save Draft
            </button>
            <button
              onClick={(e) => handleSubmit(e, "private")}
              disabled={loading}
              className="flex-1 bg-pink-600 hover:bg-pink-700 disabled:bg-pink-400 text-white font-semibold py-3 rounded-xl transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
            >
              🔒 Private
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreatePost;
