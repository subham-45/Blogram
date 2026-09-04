import { createContext, useContext, useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import socket from "../socket";

const UserContext = createContext();

// Context provider managing user authentication state and follower metrics
export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userKey, setUserKey] = useState("");
  const [followersCount, setFollowersCount] = useState(0);
  const [followingsCount, setFollowingsCount] = useState(0);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (isLoggingOut && (location.pathname === "/" || location.pathname === "/home")) {
      setIsLoggingOut(false);
    }
  }, [location.pathname, isLoggingOut]);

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

  useEffect(() => {
    if (user) {
      sessionStorage.setItem("user", JSON.stringify(user));
    }
  }, [user]);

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
    setIsLoggingOut(true);
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("userKey");
    sessionStorage.removeItem("user");
    setUser(null);
    setFollowersCount(0);
    setFollowingsCount(0);
    navigate("/", { replace: true });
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
        isLoggingOut,
        setIsLoggingOut,
        logout
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

// Custom React hook to access user authentication context
export const useUser = () => useContext(UserContext);
