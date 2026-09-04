import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useUser } from "../context/userContext";
import axios from "axios";
import { generateKey } from "../utils/crypto";

const API_URL = process.env.REACT_APP_API_URL;

// Handle Google OAuth callback parameters and authenticate user session
function GoogleAuth() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user:currentUser, setUser } = useUser();

  useEffect(() => {
    const token = searchParams.get("token");
    const username = searchParams.get("username");

    const handleGoogleLogin = async () => {
      if (!token || !username) {
        navigate("/login");
        return;
      }
      try {
        const res = await axios.get(`${API_URL}/api/auth/me`, {
            headers: { Authorization: `Bearer ${token}` },
        });
        sessionStorage.setItem("token", token);
        const userKey = generateKey(username);
        sessionStorage.setItem("userKey", userKey);
        setUser(res.data.user || res.data);
        navigate("/profile");
      } catch (err) {
        console.error("Error verifying user after Google login:", err.message);
        navigate("/login");
      }
    };

    handleGoogleLogin();
  }, [navigate, searchParams, setUser]);

  return (
    <div className="pt-20 text-center text-gray-700 dark:text-white">
      Logging in with Google...
    </div>
  );
}

export default GoogleAuth;
