import { createContext, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import socket from "../socket";

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userKey, setUserKey] = useState("");
  const [followersCount, setFollowersCount] = useState(0);
  const [followingsCount, setFollowingsCount] = useState(0);
  const navigate = useNavigate();

  // Load stored user & counts
  useEffect(() => {
    const storedUser = sessionStorage.getItem("user");
    const storedToken = sessionStorage.getItem("token");

    if (storedUser && storedToken) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (err) {
        console.error("Failed to parse stored user:", err);
      }
    }
  }, []);

  // Fetch counts from backend on mount
  useEffect(() => {
    const fetchCounts = async () => {
      const token = sessionStorage.getItem("token");
      if (!token) return;

      try {
        const res = await axios.get(
          `${process.env.REACT_APP_API_URL}/api/dashboard/follow-counts`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setFollowersCount(res.data.followerCount);
        setFollowingsCount(res.data.followingCount);
      } catch (err) {
        console.error("Failed to fetch follow counts:", err);
      }
    };

    fetchCounts();
  }, []);

  // Persist user & counts
  useEffect(() => {
    if (user) {
      sessionStorage.setItem("user", JSON.stringify(user));
    }
  }, [user]);

  // Socket listener for real-time count updates
  useEffect(() => {
    if (!socket || !user?._id) return;
    socket.emit("join-user-room", user._id);

    const handleFollowerCountUpdate = ({ userId, delta }) => {
      if (userId === user._id) {
        setFollowersCount(prev => Math.max(0, prev + delta));
      }
    };

    const handleFollowingCountUpdate = ({ userId, delta }) => {
      if (userId === user._id) {
        setFollowingsCount(prev => Math.max(0, prev + delta));
      }
    };

    socket.on("follower-count-updated", handleFollowerCountUpdate);
    socket.on("following-count-updated", handleFollowingCountUpdate);

    return () => {
      socket.off("follower-count-updated", handleFollowerCountUpdate);
      socket.off("following-count-updated", handleFollowingCountUpdate);
    };
  }, [user?._id]);

  const logout = () => {
    sessionStorage.clear();
    setUser(null);
    setFollowersCount(0);
    setFollowingsCount(0);
    navigate("/login");
  };

  return (
    <UserContext.Provider
      value={{
        user,
        setUser,
        userKey,
        setUserKey,
        followersCount,
        setFollowersCount,
        followingsCount,
        setFollowingsCount,
        logout
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);
