import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import GoogleSignInButton from "../components/GoogleSignInButton";
import { useUser } from "../context/userContext";
import { generateKey } from "../utils/crypto";
import axios from "axios";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { user: currentUser, setUser, setFollowersCount, setFollowingsCount } = useUser();
  const location = useLocation();
  const navigate = useNavigate();
  const fromProtected = location.state?.fromProtected;

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.post(
        `${process.env.REACT_APP_API_URL}/api/auth/login`,
        { email, password },
        { headers: { "Content-Type": "application/json" } }
      );
      const { user, token, followers, followings } = data;
      alert("Login successful");
      sessionStorage.setItem("token", token);
      const userKey = generateKey(user.username);
      sessionStorage.setItem("userKey", userKey);
      setUser(user);
      setFollowersCount(followers);
      setFollowingsCount(followings);
      navigate("/profile");
    } catch (error) {
      console.error("Login error:", error);
      alert(error.response?.data?.message || "Error during login");
    }
  };

  if (currentUser) {
    return (
      <div className="max-w-md mx-auto px-4 pt-20 py-12">
        <h2 className="text-3xl font-bold mb-8 text-center text-gray-900 dark:text-gray-100">
          Logout first
        </h2>
      </div>
    );
  }

  return (
    <div className="max-w-md w-full mx-auto px-4 mt-20 py-12 dark:bg-gray-800 border-indigo-900 border rounded-md">
      <h2 className="text-3xl font-bold mb-8 text-center text-gray-900 dark:text-gray-100">
        Login to Your Account
      </h2>
      {fromProtected && (
        <div className="mb-4 text-center text-sm text-red-500">
          You must login first to access that page.
        </div>
      )}
      <form onSubmit={handleLogin} className="space-y-6">
        <div>
          <label className="block font-medium text-gray-800 dark:text-gray-200">Email</label>
          <input
            type="email"
            className="mt-1 w-full border border-gray-300 dark:border-gray-700 rounded px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
            placeholder="you@example.com"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div>
          <label className="block font-medium text-gray-800 dark:text-gray-200">Password</label>
          <input
            type="password"
            className="mt-1 w-full border border-gray-300 dark:border-gray-700 rounded px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
            placeholder="••••••••"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <button
          type="submit"
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 rounded transition-colors"
        >
          Login
        </button>
      </form>
      <div className="mt-6 flex justify-center">
        <GoogleSignInButton />
      </div>
    </div>
  );
}

export default Login;
