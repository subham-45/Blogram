import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import TopicFilter from "../components/TopicFilter";
import PostGrid from "../components/PostGrid";
import TopStories from "../components/TopStories";
import Pagination from "../components/Pagination";
import socket from "../socket";

const API_URL = process.env.REACT_APP_API_URL;
const POSTS_PER_PAGE = 6;

// Public posts feed page with topic filtering, live updates, and pagination
function AllPosts() {
  const [posts, setPosts] = useState([]);
  const [topStories, setTopStories] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState("All");
  const [customSearch, setCustomSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalPosts, setTotalPosts] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTopStories = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/posts/top`);
        setTopStories(res.data);
      } catch (err) {
        console.error("Failed to fetch top stories:", err);
      }
    };
    fetchTopStories();
  }, []);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      let topicParam = "";
      if (selectedTopic === "__custom__" && customSearch.trim()) {
        topicParam = customSearch.trim();
      } else if (selectedTopic !== "All" && selectedTopic !== "__custom__") {
        topicParam = selectedTopic;
      }

      const res = await axios.get(`${API_URL}/api/posts/all`, {
        params: {
          page: currentPage,
          limit: POSTS_PER_PAGE,
          topic: topicParam || undefined,
        },
      });

      setPosts(res.data.posts || []);
      setTotalPages(res.data.totalPages || 1);
      setTotalPosts(res.data.totalPosts || 0);
    } catch (err) {
      console.error("Failed to fetch posts:", err);
    } finally {
      setLoading(false);
    }
  }, [currentPage, selectedTopic, customSearch]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  useEffect(() => {
    const handlePostCreated = (newPost) => {
      if (newPost.category === "public") {
        fetchPosts();
      }
    };

    const handlePostEdited = (updatedPost) => {
      setPosts((prev) => {
        if (updatedPost.category !== "public") {
          return prev.filter((p) => p._id !== updatedPost._id);
        }
        return prev.map((p) => (p._id === updatedPost._id ? updatedPost : p));
      });
    };

    const handlePostDeleted = (deletedId) => {
      setPosts((prev) => prev.filter((p) => p._id !== deletedId));
    };

    socket.on("postCreated", handlePostCreated);
    socket.on("postEdited", handlePostEdited);
    socket.on("postDeleted", handlePostDeleted);

    return () => {
      socket.off("postCreated", handlePostCreated);
      socket.off("postEdited", handlePostEdited);
      socket.off("postDeleted", handlePostDeleted);
    };
  }, [fetchPosts]);

  const handleCustomSearch = (query) => {
    setCustomSearch(query);
    setSelectedTopic("__custom__");
    setCurrentPage(1);
  };

  const handleTopicSelect = (topic) => {
    setSelectedTopic(topic);
    setCustomSearch("");
    setCurrentPage(1);
  };

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-200 transition-colors duration-300">
      <TopicFilter
        selected={selectedTopic}
        onSelect={handleTopicSelect}
        onCustomSearch={handleCustomSearch}
      />

      <div className="w-full px-4 sm:px-6 pt-36 sm:pt-40 pb-12">
        {customSearch && (
          <div className="mb-4 flex items-center gap-2">
            <span className="text-sm text-gray-500 dark:text-gray-400">Showing results for:</span>
            <span className="px-3 py-1 bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400 rounded-full text-sm font-semibold">
              "{customSearch}"
            </span>
            <button
              onClick={() => { setSelectedTopic("All"); setCustomSearch(""); setCurrentPage(1); }}
              className="text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 ml-1 underline"
            >
              Clear
            </button>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-8 lg:gap-10">
          <div className="lg:col-span-2 flex flex-col justify-between">
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="space-y-3 bg-white dark:bg-gray-800 p-3 rounded-xl border border-gray-100 dark:border-gray-700">
                    <div className="skeleton h-[130px] w-full rounded-lg" />
                    <div className="skeleton h-4 w-20" />
                    <div className="skeleton h-5 w-3/4" />
                    <div className="skeleton h-3 w-full" />
                  </div>
                ))}
              </div>
            ) : (
              <>
                <PostGrid posts={posts} />
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={handlePageChange}
                />
              </>
            )}
          </div>

          <div className="hidden lg:block">
            <div className="lg:sticky lg:top-[120px] w-full">
              <TopStories posts={topStories} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AllPosts;
