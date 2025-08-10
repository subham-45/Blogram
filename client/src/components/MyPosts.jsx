import { useState } from "react";
import { usePosts } from "../context/postsContext";
import MyPostCard from "./MyPostCard";
import TabButton from "./TabButton";
function MyPosts() {
  const { publicPosts, privatePosts, draftPosts } = usePosts();
  const [activeTab, setActiveTab] = useState("public");

  const getPostsByTab = () => {
    if (activeTab === "public") return publicPosts;
    if (activeTab === "private") return privatePosts;
    return draftPosts;
  };

  return (
    <div className="text-gray-900 mt-2 w-full dark:text-gray-100">
      <div className="sticky top-0 bg-white dark:bg-gray-800 z-10 pb-4">
        <h3 className="text-2xl font-bold mb-3">My Posts</h3>
        <div className="flex space-x-3">
          {["public", "private", "draft"].map((type) => (
            <TabButton
              key={type}
              label={type}
              isActive={activeTab === type}
              onClick={() => setActiveTab(type)}
            />
          ))}
        </div>
      </div>

      <div className="mt-4 space-y-4 pb-24">
        {getPostsByTab()?.length > 0 ? (
          getPostsByTab().map((post) => (
            <MyPostCard post={post} key={post._id}/>
          ))
        ) : (
          <p className="text-gray-500 dark:text-gray-400">
            No {activeTab} posts yet.
          </p>
        )}
      </div>
    </div>
  );
}

export default MyPosts;
