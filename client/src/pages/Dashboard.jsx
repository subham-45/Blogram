import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { useUser } from "../context/userContext";
import { toast } from "react-toastify";
import PostGrid from "../components/PostGrid";
import Pagination from "../components/Pagination";
import socket from "../socket";

const API_URL = process.env.REACT_APP_API_URL;
const POSTS_PER_PAGE = 6;

// User dashboard displaying public profile, follower metrics, and post feed
function Dashboard() {
  const { username } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useUser();

  const [profileUser, setProfileUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [posts, setPosts] = useState([]);
  const [followersCount, setFollowersCount] = useState(0);
  const [followingsCount, setFollowingsCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const isCurrentUser = currentUser && currentUser.username === username;

  const fetchProfile = useCallback(async () => {
    const token = sessionStorage.getItem("token");
    if (!token || !username) {
      setLoading(false);
      return;
    }
    try {
      const res = await axios.get(`${API_URL}/api/dashboard/profile/${username}`, {
        params: {
          page: currentPage,
          limit: POSTS_PER_PAGE,
        },
        headers: { Authorization: `Bearer ${token}` },
      });
      const { user, followers, followings, posts, isFollowing, totalPages: pages } = res.data;
      setProfileUser(user);
      setPosts(posts || []);
      setFollowersCount(followers || 0);
      setFollowingsCount(followings || 0);
      setIsFollowing(isFollowing);
      setTotalPages(pages || 1);
      socket.emit("join-user-room", user._id);
    } catch (err) {
      console.error("Error fetching profile:", err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  }, [username, currentPage]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  useEffect(() => {
    const handleFollowerCountUpdated = ({ userId, delta }) => {
      if (profileUser && profileUser._id === userId) {
        setFollowersCount(prev => prev + delta);
      }
    };
    const handleFollowingCountUpdated = ({ userId, delta }) => {
      if (profileUser && profileUser._id === userId) {
        setFollowingsCount(prev => prev + delta);
      }
    };
    socket.on("follower-count-updated", handleFollowerCountUpdated);
    socket.on("following-count-updated", handleFollowingCountUpdated);
    return () => {
      socket.off("follower-count-updated", handleFollowerCountUpdated);
      socket.off("following-count-updated", handleFollowingCountUpdated);
    };
  }, [profileUser]);

  const toggleFollow = async () => {
    const token = sessionStorage.getItem("token");
    if (!token) return;
    try {
      const res = await axios.post(
        `${API_URL}/api/follow/${username}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const { isFollowing: newIsFollowing } = res.data;
      setIsFollowing(newIsFollowing);
      if (profileUser) {
        socket.emit("follow-toggle", {
          targetUserId: profileUser._id,
          followerUserId: currentUser._id,
          action: newIsFollowing ? "follow" : "unfollow",
          delta: newIsFollowing ? 1 : -1
        });
      }
      toast.success(newIsFollowing ? `Following ${username}` : `Unfollowed ${username}`);
    } catch (err) {
      console.error("Follow/unfollow error:", err.response?.data?.message || err.message);
    }
  };

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  if (loading && !profileUser) {
    return (
      <div className="max-w-6xl mx-auto px-4 pt-24 space-y-4">
        <div className="skeleton h-10 w-48" />
        <div className="skeleton h-6 w-32" />
        <div className="skeleton h-32 w-full rounded-2xl" />
        <div className="skeleton h-32 w-full rounded-2xl" />
      </div>
    );
  }
  if (isCurrentUser) {
    navigate("/profile");
    return null;
  }
  if (!profileUser) {
    return (
      <div className="max-w-4xl mx-auto p-6 pt-24 text-center">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-12">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">User not found</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-20 pb-12 px-4">
      <div className="max-w-6xl mx-auto animate-fade-in-up">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 sm:p-8 mb-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-gray-100">
                {profileUser.fullName || profileUser.username}
              </h2>
              <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">@{profileUser.username}</p>
            </div>
            {currentUser && (
              <button
                onClick={toggleFollow}
                className={`text-sm px-5 py-2.5 rounded-xl font-semibold transition-all duration-200 ${
                  isFollowing
                    ? "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                    : "bg-teal-500 text-white hover:bg-teal-600 transform hover:scale-[1.02]"
                }`}
              >
                {isFollowing ? "Following ✓" : "Follow"}
              </button>
            )}
          </div>
          <div className="flex gap-6 mt-4 text-sm">
            <span className="text-gray-600 dark:text-gray-400">
              <strong className="text-gray-900 dark:text-gray-100">{followersCount}</strong> Followers
            </span>
            <span className="text-gray-600 dark:text-gray-400">
              <strong className="text-gray-900 dark:text-gray-100">{followingsCount}</strong> Following
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg">
            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-4">About</h3>
            <div className="space-y-3 text-sm">
              <p><span className="font-medium text-gray-500 dark:text-gray-400">Name:</span> <span className="text-gray-900 dark:text-gray-100">{profileUser.fullName}</span></p>
              <p>
                <span className="font-medium text-gray-500 dark:text-gray-400">Bio:</span>{" "}
                <span className="text-gray-900 dark:text-gray-100">
                  {profileUser.bio || <span className="italic text-gray-400">Not provided</span>}
                </span>
              </p>
              <p>
                <span className="font-medium text-gray-500 dark:text-gray-400">
                  {profileUser.isStudent ? "Studies at" : "Works at"}:
                </span>{" "}
                <span className="text-gray-900 dark:text-gray-100">
                  {profileUser.institution || <span className="italic text-gray-400">Not provided</span>}
                </span>
              </p>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg">
            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-4">Links</h3>
            <ul className="space-y-2.5 text-sm">
              {["website", "linkedin", "github", "twitter"].map(link => (
                <li key={link} className="flex items-center gap-2">
                  <span className="font-medium text-gray-500 dark:text-gray-400 capitalize w-20">{link}:</span>
                  {profileUser[link] ? (
                    <a
                      href={profileUser[link]}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-teal-600 dark:text-teal-400 hover:underline truncate"
                    >
                      {link.charAt(0).toUpperCase() + link.slice(1)}
                    </a>
                  ) : (
                    <span className="text-gray-400 italic">Not provided</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-2xl font-extrabold text-gray-900 dark:text-gray-100">
              Public Posts
            </h3>
            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
              {posts.length > 0 ? `${posts.length} stories` : ""}
            </span>
          </div>

          <PostGrid posts={posts} />

          {totalPages > 1 && (
            <div className="pt-6">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
