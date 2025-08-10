import { useEffect, useState } from "react";
import axios from "axios";
import TopicFilter from "../components/TopicFilter";
import PostGrid from "../components/PostGrid";
import TopStories from "../components/TopStories";

const API_URL = process.env.REACT_APP_API_URL;

function AllPosts() {
  const [posts, setPosts] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState("All");

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/posts/all`);
        setPosts(res.data);
      } catch (err) {
        console.error("Failed to fetch posts:", err);
      }
    };
    fetchPosts();
  }, []);

  const filteredPosts =
    selectedTopic === "All"
      ? posts
      : posts.filter((post) => post.topic === selectedTopic);

  return (
    <div className="px-4 sm:px-6 pt-24 min-h-[max(100vh,100%)] bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 transition-colors duration-300">
      <TopicFilter selected={selectedTopic} onSelect={setSelectedTopic} />
      <div className="grid lg:grid-cols-6 gap-8 lg:gap-10 pt-10 sm:pt-14 mt-6 sm:mt-10">
        <div className="lg:col-span-4">
          <PostGrid posts={filteredPosts} />
        </div>
        <div className="hidden lg:block lg:col-span-2">
          <div className="lg:sticky lg:top-[138px] w-full">
            <TopStories posts={posts.slice(0, 5)} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default AllPosts;
