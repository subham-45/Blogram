import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { useUser } from "../context/userContext";
import socket from "../socket";

const API_URL = process.env.REACT_APP_API_URL;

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

  const isCurrentUser = currentUser && currentUser.username === username;

  useEffect(() => {
    const fetchProfile = async () => {
      const token = sessionStorage.getItem("token");
      if (!token || !username) {
        setLoading(false);
        return;
      }
      try {
        const res = await axios.get(`${API_URL}/api/dashboard/profile/${username}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const { user, followers, followings, posts, isFollowing } = res.data;
        setProfileUser(user);
        setPosts(posts);
        setFollowersCount(followers);
        setFollowingsCount(followings);
        setIsFollowing(isFollowing);
        socket.emit("join-user-room", user._id);
      } catch (err) {
        console.error("Error fetching profile:", err.response?.data?.message || err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [username, currentUser]);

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
  }, [profileUser, currentUser]);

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
    } catch (err) {
      console.error("Follow/unfollow error:", err.response?.data?.message || err.message);
    }
  };

  if (loading) return <p className="text-center pt-20 dark:text-gray-100">Loading...</p>;
  if (isCurrentUser) {
    navigate("/profile");
    return null;
  }
  if (!profileUser) return <p className="text-center pt-20 dark:text-gray-100">User not found</p>;

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 pt-20 text-gray-800 dark:text-gray-100">
      <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
        <h2 className="text-2xl sm:text-3xl font-bold">{profileUser.username}'s Profile</h2>
        {currentUser && (
          <button
            onClick={toggleFollow}
            className={`text-sm px-4 py-2 rounded transition ${
              isFollowing
                ? "bg-gray-300 text-black dark:bg-gray-600 dark:text-white"
                : "bg-indigo-600 text-white hover:bg-indigo-700"
            }`}
          >
            {isFollowing ? "Unfollow" : "Follow"}
          </button>
        )}
      </div>

      <div className="space-y-6">
        <div className="flex flex-wrap gap-6 text-sm text-gray-600 dark:text-gray-400">
          <span>Followers: <strong>{followersCount}</strong></span>
          <span>Following: <strong>{followingsCount}</strong></span>
        </div>

        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
          <h3 className="text-lg sm:text-xl font-semibold mb-4">About</h3>
          <p className="mb-2"><span className="font-medium">Name:</span> {profileUser.fullName}</p>
          <p className="mb-2">
            <span className="font-medium">Bio:</span>{" "}
            {profileUser.bio || <span className="text-gray-500 italic">This field is empty</span>}
          </p>
          <p className="mb-2">
            <span className="font-medium">
              {profileUser.isStudent ? "Studies at" : "Works at"}:
            </span>{" "}
            {profileUser.institution || <span className="text-gray-500 italic">This field is empty</span>}
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
          <h3 className="text-lg sm:text-xl font-semibold mb-4">Links</h3>
          <ul className="space-y-2 break-words">
            {["website", "linkedin", "github", "twitter"].map(link => (
              <li key={link}>
                {link}:{" "}
                {profileUser[link] ? (
                  <a
                    href={profileUser[link]}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 dark:text-blue-400 hover:underline break-all"
                  >
                    {link.charAt(0).toUpperCase() + link.slice(1)}
                  </a>
                ) : (
                  <span className="text-gray-500 italic">Not Provided</span>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
          <h3 className="text-lg sm:text-xl font-semibold mb-4">Public Posts</h3>
          {posts.length > 0 ? (
            <div className="space-y-4">
              {posts.map(post => (
                <Link to={`/post/${post._id}`} key={post._id}>
                  <div className="border-b border-gray-300 dark:border-gray-700 pb-4 hover:bg-gray-50 dark:hover:bg-gray-700 rounded transition">
                    <h4 className="font-medium">{post.title}</h4>
                    <p className="text-gray-700 dark:text-gray-300">{post.body}</p>
                    <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                      {new Date(post.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-gray-600 dark:text-gray-400">No posts yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
