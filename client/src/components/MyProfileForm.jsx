import { useState } from "react";
import { useUser } from "../context/userContext";
import axios from "axios";

function MyProfileForm() {
  const { user: currentUser, setUser } = useUser();
  const [formData, setFormData] = useState({
    country: currentUser?.country || "",
    state: currentUser?.state || "",
    city: currentUser?.city || "",
    postalCode: currentUser?.postalCode || "",
    isStudent: currentUser?.isStudent || false,
    institution: currentUser?.institution || "",
    bio: currentUser?.bio || "",
    website: currentUser?.website || "",
    linkedin: currentUser?.linkedin || "",
    github: currentUser?.github || "",
    twitter: currentUser?.twitter || "",
    dob: currentUser?.dob || "",
    gender: currentUser?.gender || "",
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = sessionStorage.getItem("token");
    if (!token) return alert("Login first");
    try {
      const { data } = await axios.put(
        `${process.env.REACT_APP_API_URL}/api/dashboard/profile`,
        formData,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setUser(data.user);
      alert("Profile updated successfully!");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update profile");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-1">
      <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 ">Additional Details</h3>
      <div>
        <label className="block font-medium text-gray-800 dark:text-gray-200">Date of Birth</label>
        <input
          type="date"
          name="dob"
          value={formData.dob}
          onChange={handleChange}
          className="w-full border border-gray-300 dark:border-gray-700 rounded px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
        />
      </div>
      <div>
        <label className="block font-medium text-gray-800 dark:text-gray-200">Gender</label>
        <select
          name="gender"
          value={formData.gender}
          onChange={handleChange}
          className="w-full border border-gray-300 dark:border-gray-700 rounded px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
        >
          <option value="">Select Gender</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
          <option value="non-binary">Non-binary</option>
          <option value="other">Other</option>
          <option value="prefer-not-to-say">Prefer not to say</option>
        </select>
      </div>

      {["country", "state", "city", "postalCode", "institution"].map((field) => (
        <div key={field}>
          <label className="block font-medium text-gray-800 dark:text-gray-200">
            {field.charAt(0).toUpperCase() + field.slice(1)}
          </label>
          <input
            type="text"
            name={field}
            value={formData[field]}
            onChange={handleChange}
            className="w-full border border-gray-300 dark:border-gray-700 rounded px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
          />
        </div>
      ))}

      <div className="flex items-center space-x-2">
        <input
          type="checkbox"
          name="isStudent"
          checked={formData.isStudent}
          onChange={handleChange}
          className="accent-indigo-600"
        />
        <label className="block font-medium text-gray-800 dark:text-gray-200">Are you a student?</label>
      </div>

      {["website", "linkedin", "github", "twitter"].map((field) => (
        <div key={field}>
          <label className="block font-medium text-gray-800 dark:text-gray-200">
            {field.charAt(0).toUpperCase() + field.slice(1)}
          </label>
          <input
            type="text"
            name={field}
            value={formData[field]}
            onChange={handleChange}
            className="w-full border border-gray-300 dark:border-gray-700 rounded px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
          />
        </div>
      ))}

      <div>
        <label className="block font-medium text-gray-800 dark:text-gray-200">Bio</label>
        <textarea
          name="bio"
          value={formData.bio}
          onChange={handleChange}
          rows={3}
          className="w-full border border-gray-300 dark:border-gray-700 rounded px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
        />
      </div>

      <button
        type="submit"
        className="mt-6 w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 rounded"
      >
        Update Profile
      </button>
    </form>
  );
}

export default MyProfileForm;