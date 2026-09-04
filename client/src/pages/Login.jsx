import { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import GoogleSignInButton from "../components/GoogleSignInButton";
import { useUser } from "../context/userContext";
import { generateKey } from "../utils/crypto";
import { toast } from "react-toastify";
import axios from "axios";

// User login page handling credentials authentication and session storage
function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { user: currentUser, setUser, setFollowersCount, setFollowingsCount } = useUser();
  const location = useLocation();
  const navigate = useNavigate();
  const fromProtected = location.state?.fromProtected;

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await axios.post(
        `${process.env.REACT_APP_API_URL}/api/auth/login`,
        { email, password },
        { headers: { "Content-Type": "application/json" } }
      );
      const { user, token, followers, followings } = data;
      toast.success(`Welcome back, ${user.fullName || user.username}!`);
      sessionStorage.setItem("token", token);
      const userKey = generateKey(user.username);
      sessionStorage.setItem("userKey", userKey);
      setUser(user);
      setFollowersCount(followers);
      setFollowingsCount(followings);
      navigate("/profile");
    } catch (error) {
      console.error("Login error:", error);
      toast.error(error.response?.data?.message || "Error during login");
    } finally {
      setLoading(false);
    }
  };

  if (currentUser) {
    return (
      <div className="max-w-md mx-auto px-4 pt-28 py-12 text-center">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            You're already logged in
          </h2>
          <p className="text-gray-500 dark:text-gray-400 mt-2">Please logout first to switch accounts.</p>
        </div>
      </div>
    );
  }

  const inputClass =
    "w-full border border-gray-200 dark:border-gray-600 rounded-xl px-3 py-2 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm transition-all duration-200";

  return (
    <div className="min-h-full bg-gray-50 dark:bg-gray-900 px-4 pt-20 pb-8 flex items-start sm:items-center justify-center">
      <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 animate-fade-in-up">
        <div className="text-center mb-5">
          <h2 className="text-2xl font-extrabold text-gray-900 dark:text-gray-100">
            Welcome Back
          </h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Sign in to your Blogram account</p>
        </div>

        {fromProtected && (
          <div className="mb-4 p-2.5 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-center text-xs font-medium text-red-600 dark:text-red-400">
            ⚠️ You must login first to access that page.
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">Email *</label>
            <input
              type="email"
              className={inputClass}
              placeholder="you@example.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">Password *</label>
            <input
              type="password"
              className={inputClass}
              placeholder="••••••••"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-teal-500 hover:bg-teal-600 disabled:bg-teal-400 text-white font-semibold py-2.5 rounded-xl transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] text-sm mt-1"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="my-4 relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-200 dark:border-gray-700" />
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="px-2 bg-white dark:bg-gray-800 text-gray-400">or continue with</span>
          </div>
        </div>

        <GoogleSignInButton />

        <p className="mt-4 text-center text-xs text-gray-500 dark:text-gray-400">
          Don't have an account?{" "}
          <Link to="/register" className="font-semibold text-teal-600 hover:text-teal-500 dark:text-teal-400">
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
