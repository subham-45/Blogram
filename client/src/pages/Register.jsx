import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import GoogleSignInButton from "../components/GoogleSignInButton";
import { useUser } from "../context/userContext";
import { generateKey } from "../utils/crypto";
import axios from "axios";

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
  const [error, setError] = useState("");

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
      setError(`Missing: ${missing.map(([k]) => k).join(", ")}`);
      return;
    }
    try {
      const { data } = await axios.post(
        `${process.env.REACT_APP_API_URL}/api/auth/register`,
        formData,
        { headers: { "Content-Type": "application/json" } }
      );
      const { user, token, followers, followings } = data;
      alert("Registration successful");
      sessionStorage.setItem("token", token);
      const userKey = generateKey(user.username);
      setUser(user);
      setUserKey(userKey);
      setFollowersCount(followers);
      setFollowingsCount(followings);
      navigate("/profile");
    } catch (err) {
      setError(err.response?.data?.message || "Error during registration");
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
    <div className="max-w-lg mx-auto w-full px-4 mt-20 py-10 bg-white dark:bg-gray-800 border border-indigo-900 rounded-lg shadow">
      <h2 className="text-2xl sm:text-3xl font-bold mb-4 text-center text-gray-900 dark:text-gray-100">
        Create an Account
      </h2>
      {error && <p className="text-red-500 mb-4">{error}</p>}
      <form onSubmit={handleRegister} className="space-y-4">
        <div>
          <label className="block font-medium text-gray-800 dark:text-gray-200">Full Name *</label>
          <input
            type="text"
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            placeholder="Your full name"
            required
            className="w-full border border-gray-300 dark:border-gray-700 rounded px-3 py-2 dark:bg-gray-800 dark:text-white"
          />
        </div>
        <div>
          <label className="block font-medium text-gray-800 dark:text-gray-200">Username *</label>
          <input
            type="text"
            name="username"
            value={formData.username}
            onChange={handleChange}
            placeholder="Your username"
            required
            className="w-full border border-gray-300 dark:border-gray-700 rounded px-3 py-2 dark:bg-gray-800 dark:text-white"
          />
        </div>
        <div>
          <label className="block font-medium text-gray-800 dark:text-gray-200">Email *</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="you@example.com"
            required
            className="w-full border border-gray-300 dark:border-gray-700 rounded px-3 py-2 dark:bg-gray-800 dark:text-white"
          />
          <button type="button" className="mt-1 text-sm text-indigo-600 hover:underline dark:text-indigo-300" disabled>
            Verify Email
          </button>
        </div>
        <div>
          <label className="block font-medium text-gray-800 dark:text-gray-200">Password *</label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="••••••••"
            required
            className="w-full border border-gray-300 dark:border-gray-700 rounded px-3 py-2 dark:bg-gray-800 dark:text-white"
          />
        </div>
        <div>
          <label className="block font-medium text-gray-800 dark:text-gray-200">Phone</label>
          <input
            type="text"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            className="w-full border border-gray-300 dark:border-gray-700 rounded px-3 py-2 dark:bg-gray-800 dark:text-white"
          />
          <button type="button" className="mt-1 text-sm text-indigo-600 hover:underline dark:text-indigo-300" disabled>
            Verify Phone
          </button>
        </div>
        <button
          type="submit"
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 rounded"
        >
          Register
        </button>
      </form>
      <div className="mt-4">
        <GoogleSignInButton />
      </div>
      <h2 className="mt-4 text-center text-gray-600 dark:text-gray-400">
        Already registered?{" "}
        <Link
          to="/login"
          className="font-medium text-indigo-600 hover:underline dark:text-indigo-300 dark:hover:text-indigo-500"
        >
          Log in
        </Link>
      </h2>
    </div>
  );
}

export default Register;
