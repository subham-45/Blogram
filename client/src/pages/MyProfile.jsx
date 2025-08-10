import { useEffect } from "react";
import { useUser } from "../context/userContext";
import { usePosts } from "../context/postsContext";
import MyProfileForm from "../components/MyProfileForm";
import MyPosts from "../components/MyPosts";
import { decryptField } from "../utils/crypto";
import ReadOnlyInput from "../components/ReadOnlyInput";
import axios from "axios";

function MyProfile() {
  const { user: currentUser, followersCount, followingsCount } = useUser();
  const { updatePosts } = usePosts();

  useEffect(() => {
    const fetchAndDecryptPosts = async () => {
      const token = sessionStorage.getItem("token");
      const userKey = sessionStorage.getItem("userKey");
      if (!token || !currentUser?.username) return;

      try {
        const res = await axios.get(
          `${process.env.REACT_APP_API_URL}/api/posts/user/${currentUser.username}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        const decryptedPosts = res.data.map(post => {
          if (post.category === "public" || !userKey) return post;
          return {
            ...post,
            title: decryptField(post.title, userKey) || post.title,
            body: decryptField(post.body, userKey) || post.body,
            topic: decryptField(post.topic, userKey) || post.topic
          };
        });

        updatePosts(decryptedPosts);
      } catch (err) {
        console.error("Failed to fetch/decrypt posts:", err);
      }
    };

    fetchAndDecryptPosts();
  }, [currentUser?.username, updatePosts]);

  return (
    <div className="flex flex-col lg:flex-row overflow-hidden mt-14 max-w-[1600px] mx-auto dark:bg-gray-700">
      <div className="w-full lg:w-[60%] border-b lg:border-b-0 lg:border-r border-gray-200 dark:border-gray-700 flex flex-col">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
          <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-gray-100">My Profile</h2>
          <div className="flex flex-wrap gap-4 mb-4 text-sm">
            <span className="text-gray-600 dark:text-gray-300">Followers: {followersCount}</span>
            <span className="text-gray-600 dark:text-gray-300">Following: {followingsCount}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3">
            <ReadOnlyInput label="Email" value={currentUser.email} />
            <ReadOnlyInput label="Username" value={currentUser.username} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <ReadOnlyInput label="Full Name" value={currentUser.fullName} />
            <ReadOnlyInput label="Phone" value={currentUser.phone} />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 hide-scrollbar dark:bg-gray-900">
          <MyProfileForm />
        </div>
      </div>
      <div className="w-full lg:w-[40%] overflow-y-auto overflow-x-hidden p-6 pt-0 border-t lg:border-t-0 lg:border-l border-gray-200 dark:border-gray-700 dark:bg-gray-900">
        <MyPosts />
      </div>
    </div>
  );
}

export default MyProfile;
