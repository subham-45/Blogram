import { useState } from "react";
import { useUser } from "../context/userContext";
import MyProfileForm from "../components/MyProfileForm";
import MyPosts from "../components/MyPosts";
import ReadOnlyInput from "../components/ReadOnlyInput";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL;

// Renders profile header with counts and read-only user attributes
function ProfileHeader({ followersCount, followingsCount, currentUser }) {
  return (
    <div className="flex-shrink-0 p-4 sm:p-6 bg-white dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 dark:text-gray-100">
          My Profile
        </h2>
        <div className="flex gap-3 text-xs sm:text-sm">
          <span className="text-gray-600 dark:text-gray-400">
            <strong className="text-gray-900 dark:text-gray-100">{followersCount}</strong> Followers
          </span>
          <span className="text-gray-600 dark:text-gray-400">
            <strong className="text-gray-900 dark:text-gray-100">{followingsCount}</strong> Following
          </span>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:gap-3">
        <ReadOnlyInput label="Email" value={currentUser.email} />
        <ReadOnlyInput label="Username" value={currentUser.username} />
        <ReadOnlyInput label="Full Name" value={currentUser.fullName} />
        <ReadOnlyInput label="Phone" value={currentUser.phone || "Not provided"} />
      </div>
    </div>
  );
}

// Renders profile edit form and account deletion trigger
function ProfileBody({ onDelete, deleting }) {
  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 hide-scrollbar bg-gray-50 dark:bg-gray-900">
      <MyProfileForm />
      <div className="mt-8 pt-6 border-t border-red-200 dark:border-red-900/30">
        <h4 className="text-sm font-bold text-red-600 dark:text-red-400 uppercase tracking-wider mb-2">
          Danger Zone
        </h4>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
          Permanently delete your account and all associated data. This action cannot be undone.
        </p>
        <button
          onClick={onDelete}
          disabled={deleting}
          className="px-5 py-2.5 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white rounded-xl font-semibold text-sm transition-all duration-200 transform hover:scale-[1.02]"
        >
          {deleting ? "Deleting..." : "🗑️ Delete My Account"}
        </button>
      </div>
    </div>
  );
}

// Manages profile overview, account deletion, and post management view
function MyProfile() {
  const { user: currentUser, logout, followersCount, followingsCount } = useUser();
  const navigate = useNavigate();
  const [deleting, setDeleting] = useState(false);
  const [mobileTab, setMobileTab] = useState("profile");

  const handleDeleteAccount = async () => {
    const first = window.confirm("⚠️ Are you sure you want to permanently delete your account? This cannot be undone.");
    if (!first) return;
    const second = window.confirm("This will delete ALL your posts, followers, and profile data. Type confirm by clicking OK.");
    if (!second) return;

    setDeleting(true);
    try {
      const token = sessionStorage.getItem("token");
      await axios.delete(`${API_URL}/api/auth/account`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Account deleted successfully. Goodbye! 👋");
      logout();
    } catch (err) {
      toast.error("Failed to delete account");
      console.error(err);
    } finally {
      setDeleting(false);
    }
  };

  const sharedHeaderProps = { followersCount, followingsCount, currentUser };
  const sharedBodyProps = { onDelete: handleDeleteAccount, deleting };

  return (
    <div className="h-full overflow-hidden flex flex-col bg-gray-50 dark:bg-gray-900 pt-16">

      <div className="lg:hidden flex flex-col flex-1 min-h-0 overflow-hidden">
        <div className="flex-shrink-0 flex border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
          {[
            { key: "profile", label: "👤 Profile" },
            { key: "posts",   label: "📝 My Posts" },
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setMobileTab(key)}
              className={`flex-1 py-2.5 text-sm font-semibold transition-colors duration-200 border-b-2 ${
                mobileTab === key
                  ? "border-teal-500 text-teal-600 dark:text-teal-400"
                  : "border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {mobileTab === "profile" ? (
          <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
            <ProfileHeader {...sharedHeaderProps} />
            <ProfileBody {...sharedBodyProps} />
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto hide-scrollbar bg-white dark:bg-gray-800">
            <MyPosts />
          </div>
        )}
      </div>

      <div className="hidden lg:flex flex-row flex-1 min-h-0 max-w-[1600px] w-full mx-auto overflow-hidden">
        <div className="w-[55%] border-r border-gray-200 dark:border-gray-800 flex flex-col overflow-hidden ml-2">
          <ProfileHeader {...sharedHeaderProps} />
          <ProfileBody {...sharedBodyProps} />
        </div>

        <div className="w-[45%] overflow-y-auto overflow-x-hidden hide-scrollbar bg-gray-50 dark:bg-gray-900">
          <MyPosts />
        </div>
      </div>

    </div>
  );
}

export default MyProfile;
