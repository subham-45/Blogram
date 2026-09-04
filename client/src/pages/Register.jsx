import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import GoogleSignInButton from "../components/GoogleSignInButton";
import { useUser } from "../context/userContext";
import { generateKey } from "../utils/crypto";
import { toast } from "react-toastify";
import axios from "axios";

// User registration page handling account creation and initial session setup
function Register() {
  const [formData, setFormData] = useState({
    fullName: "",
    username: "",
    email: "",
    password: "",
    phone: "",
  });
  const { user: currentUser, setUser, setUserKey, setFollowersCount, setFollowingsCount } = useUser();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    const { fullName, username, email, password } = formData;
    const requiredFields = { fullName, username, email, password };
    const missing = Object.entries(requiredFields).filter(([_, v]) => !v);
    if (missing.length > 0) {
      toast.error(`Missing: ${missing.map(([k]) => k).join(", ")}`);
      return;
    }
    setLoading(true);
    try {
      const { data } = await axios.post(
        `${process.env.REACT_APP_API_URL}/api/auth/register`,
        formData,
        { headers: { "Content-Type": "application/json" } }
      );
      const { user, token, followers, followings } = data;
      toast.success(`Welcome to Blogram, ${user.fullName || user.username}!`);
      sessionStorage.setItem("token", token);
      const userKey = generateKey(user.username);
      setUser(user);
      setUserKey(userKey);
      setFollowersCount(followers);
      setFollowingsCount(followings);
      navigate("/profile");
    } catch (err) {
      toast.error(err.response?.data?.message || "Error during registration");
    } finally {
      setLoading(false);
    }
  };

  if (currentUser) {
    return (
      <div className="max-w-md mx-auto px-4 pt-28 py-12 text-center">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">You're already logged in</h2>
          <p className="text-gray-500 dark:text-gray-400 mt-2">Please logout first to create a new account.</p>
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
          <h2 className="text-2xl font-extrabold text-gray-900 dark:text-gray-100">Create an Account</h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Join the Blogram community</p>
        </div>

        <form onSubmit={handleRegister} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">Full Name *</label>
              <input
                type="text" name="fullName" value={formData.fullName}
                onChange={handleChange} placeholder="Your name" required
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">Username *</label>
              <input
                type="text" name="username" value={formData.username}
                onChange={handleChange} placeholder="@handle" required
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">Email *</label>
            <input
              type="email" name="email" value={formData.email}
              onChange={handleChange} placeholder="you@example.com" required
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">Password *</label>
            <input
              type="password" name="password" value={formData.password}
              onChange={handleChange} placeholder="••••••••" required
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">
              Phone <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <input
              type="text" name="phone" value={formData.phone}
              onChange={handleChange} placeholder="+1 234 567 8900"
              className={inputClass}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-teal-500 hover:bg-teal-600 disabled:bg-teal-400 text-white font-semibold py-2.5 rounded-xl transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] text-sm mt-1"
          >
            {loading ? "Creating account..." : "Create Account"}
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
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-teal-600 hover:text-teal-500 dark:text-teal-400">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Register;
