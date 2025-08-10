import { useState } from "react";
import { useUser } from "../context/userContext";
import { encryptField } from "../utils/crypto";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL;

function CreatePost() {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [image, setImage] = useState(null);
  const [topic, setTopic] = useState("Technology");
  const [customTopic, setCustomTopic] = useState("");

  const { user: currentUser } = useUser();
  const navigate = useNavigate();

  if (!currentUser) {
    return (
      <div className="max-w-md mx-auto px-4 pt-20 py-12">
        <h2 className="text-3xl font-bold mb-8 text-center text-gray-800 dark:text-gray-100">
          Login first
        </h2>
      </div>
    );
  }

  const makepublic = (e) => handleSubmit(e, "public");
  const makedraft = (e) => handleSubmit(e, "draft");
  const makeprivate = (e) => handleSubmit(e, "private");

  const handleSubmit = async (e, category) => {
    e.preventDefault();
    const token = sessionStorage.getItem("token");
    if (!token) return;
    const userKey = sessionStorage.getItem("userKey");

    const formData = new FormData();
    formData.append("category", category);

    if (category === "private" || category === "draft") {
      formData.append("title", encryptField(title, userKey));
      formData.append("body", encryptField(body, userKey));
      formData.append("topic", encryptField(topic, userKey));
    } else {
      formData.append("title", title);
      formData.append("body", body);
      formData.append("topic", topic === "Others" ? customTopic : topic);
    }

    if (image) {
      formData.append("image", image);
    }

    try {
      await axios.post(`${API_URL}/api/posts`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });
      alert("Post created!");
      navigate("/home");
    } catch (err) {
      console.error(err.response?.data?.message || err.message);
      alert("Failed to create post.");
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-16 mb-20 px-4 sm:px-6 py-4 sm:py-6 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 min-h-screen border-indigo-400 border dark:border-0 rounded-lg">
      <h2 className="text-2xl sm:text-3xl font-bold pb-4 sm:pb-6 text-center sm:text-left">
        Create New Post
      </h2>
      <form className="space-y-4 sm:space-y-5">
        <div>
          <label className="block font-medium mb-1">Title</label>
          <input
            type="text"
            className="w-full border dark:border-gray-500 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 px-3 py-2 rounded text-sm sm:text-base"
            value={title}
            placeholder="Give your blog a suitable title"
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="block font-medium mb-1">Topic</label>
          <select
            className="w-full border dark:border-gray-500 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 px-3 py-2 rounded text-sm sm:text-base"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          >
            {[
              "Art & Culture",
              "Business",
              "Education",
              "Finance",
              "Food",
              "Health & Lifestyle",
              "News",
              "Science",
              "Sports",
              "Technology",
              "Travel",
              "Web Dev",
              "Others",
            ].map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        {topic === "Others" && (
          <div>
            <label className="block font-medium mb-1">Please mention your topic</label>
            <input
              type="text"
              className="w-full border dark:border-gray-500 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 px-3 py-2 rounded text-sm sm:text-base"
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              placeholder="e.g. AI in Agriculture"
              required
            />
          </div>
        )}

        <div>
          <label className="block font-medium mb-1">Body</label>
          <textarea
            className="w-full border dark:border-gray-500 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 px-3 py-2 rounded text-sm sm:text-base"
            rows="6"
            value={body}
            placeholder="Your blog goes here"
            onChange={(e) => setBody(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="block font-medium mb-1">Image</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setImage(e.target.files[0])}
            className="block w-full text-gray-800 dark:text-gray-100 text-sm sm:text-base"
          />
        </div>

        <div className="flex flex-col sm:flex-row flex-wrap gap-3 pt-2">
          <button
            onClick={makepublic}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded text-sm sm:text-base w-full sm:w-auto"
          >
            Publish
          </button>
          <button
            onClick={makedraft}
            className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded text-sm sm:text-base w-full sm:w-auto"
          >
            Save As Draft
          </button>
          <button
            onClick={makeprivate}
            className="bg-pink-600 hover:bg-pink-700 text-white px-4 py-2 rounded text-sm sm:text-base w-full sm:w-auto"
          >
            Private Post
          </button>
        </div>
      </form>
    </div>
  );
}

export default CreatePost;
