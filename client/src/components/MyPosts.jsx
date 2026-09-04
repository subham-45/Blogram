import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { useUser } from "../context/userContext";
import { decryptField } from "../utils/crypto";
import MyPostCard from "./MyPostCard";
import TabButton from "./TabButton";
import Pagination from "./Pagination";
import socket from "../socket";

const API_URL = process.env.REACT_APP_API_URL;
const POSTS_PER_PAGE = 4;

// Render user authored posts list with tab filtering and pagination
function MyPosts() {
  const { user: currentUser } = useUser();
  const [activeTab, setActiveTab] = useState("public");
  const [posts, setPosts] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const fetchMyPosts = useCallback(async () => {
    const token = sessionStorage.getItem("token");
    const userKey = sessionStorage.getItem("userKey");
    if (!token || !currentUser?.username) return;

    setLoading(true);
    try {
      const res = await axios.get(
        `${API_URL}/api/posts/user/${currentUser.username}`,
        {
          params: {
            category: activeTab,
            page: currentPage,
            limit: POSTS_PER_PAGE,
          },
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const rawPosts = res.data.posts || [];
      const decrypted = rawPosts.map((post) => {
        if (post.category === "public" || !userKey) return post;
        return {
          ...post,
          title: decryptField(post.title, userKey) || post.title,
          body: decryptField(post.body, userKey) || post.body,
          topic: decryptField(post.topic, userKey) || post.topic,
        };
      });

      setPosts(decrypted);
      setTotalPages(res.data.totalPages || 1);
    } catch (err) {
      console.error("Failed to fetch user posts:", err);
    } finally {
      setLoading(false);
    }
  }, [currentUser?.username, activeTab, currentPage]);

  useEffect(() => {
    fetchMyPosts();
  }, [fetchMyPosts]);

  useEffect(() => {
    const handleRefresh = () => {
      fetchMyPosts();
    };

    socket.on("postCreated", handleRefresh);
    socket.on("postEdited", handleRefresh);
    socket.on("postDeleted", handleRefresh);

    return () => {
      socket.off("postCreated", handleRefresh);
      socket.off("postEdited", handleRefresh);
      socket.off("postDeleted", handleRefresh);
    };
  }, [fetchMyPosts]);

  const handleTabChange = (type) => {
    setActiveTab(type);
    setCurrentPage(1);
  };

  return (
    <div className="text-gray-900 dark:text-gray-100 flex flex-col min-h-full p-6 pt-2">
      <div>
        <div className="sticky top-0 bg-white dark:bg-gray-800 lg:bg-gray-50 lg:dark:bg-gray-900 z-10 pb-4 pt-4">
          <h3 className="text-2xl font-extrabold mb-4">My Posts</h3>
          <div className="flex gap-2">
            {["public", "private", "draft"].map((type) => (
              <TabButton
                key={type}
                label={type}
                isActive={activeTab === type}
                onClick={() => handleTabChange(type)}
              />
            ))}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {loading ? (
            <>
              {[...Array(4)].map((_, i) => (
                <div key={i} className="bg-white dark:bg-gray-800 rounded-xl overflow-hidden border border-gray-100 dark:border-gray-700 space-y-2">
                  <div className="skeleton h-[130px] w-full" />
                  <div className="p-3 space-y-2">
                    <div className="skeleton h-3 w-20 rounded-full" />
                    <div className="skeleton h-4 w-3/4" />
                    <div className="skeleton h-3 w-full" />
                  </div>
                </div>
              ))}
            </>
          ) : posts.length > 0 ? (
            posts.map((post) => (
              <MyPostCard post={post} key={post._id} />
            ))
          ) : (
            <div className="col-span-2 text-center py-12">
              <p className="text-3xl mb-2">
                {activeTab === "private" ? "🔒" : activeTab === "draft" ? "📝" : "📭"}
              </p>
              <p className="text-gray-500 dark:text-gray-400 font-medium">
                No {activeTab} posts yet
              </p>
              <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
                {activeTab === "public"
                  ? "Publish a post to see it here"
                  : activeTab === "private"
                    ? "Your encrypted posts will appear here"
                    : "Save a draft to continue later"}
              </p>
            </div>
          )}
        </div>
      </div>

      {!loading && totalPages >= 1 && (
        <div className="pt-4 pb-2">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      )}
    </div>
  );
}

export default MyPosts;
