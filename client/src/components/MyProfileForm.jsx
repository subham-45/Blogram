import { useState } from "react";
import { useUser } from "../context/userContext";
import { toast } from "react-toastify";
import axios from "axios";

// Render form for updating user profile attributes and social links
function MyProfileForm() {
  const { user: currentUser, setUser } = useUser();
  const [loading, setLoading] = useState(false);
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
    if (!token) return toast.error("Login first");
    setLoading(true);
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
      toast.success("Profile updated successfully!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full border border-gray-200 dark:border-gray-600 rounded-xl px-4 py-2.5 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 transition-all duration-200 text-sm";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">Additional Details</h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Date of Birth</label>
          <input type="date" name="dob" value={formData.dob} onChange={handleChange} className={inputClass} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Gender</label>
          <select name="gender" value={formData.gender} onChange={handleChange} className={inputClass}>
            <option value="">Select Gender</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="non-binary">Non-binary</option>
            <option value="other">Other</option>
            <option value="prefer-not-to-say">Prefer not to say</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {["country", "state", "city", "postalCode"].map((field) => (
          <div key={field}>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              {field === "postalCode" ? "Postal Code" : field.charAt(0).toUpperCase() + field.slice(1)}
            </label>
            <input type="text" name={field} value={formData[field]} onChange={handleChange} className={inputClass} />
          </div>
        ))}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Institution</label>
        <input type="text" name="institution" value={formData.institution} onChange={handleChange} className={inputClass} placeholder="University or Company" />
      </div>

      <div className="flex items-center gap-2 py-1">
        <input
          type="checkbox"
          name="isStudent"
          checked={formData.isStudent}
          onChange={handleChange}
          className="w-4 h-4 accent-teal-600 rounded"
        />
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">I'm a student</label>
      </div>

      <div className="space-y-3">
        <h4 className="text-sm font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Social Links</h4>
        {["website", "linkedin", "github", "twitter"].map((field) => (
          <div key={field}>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              {field.charAt(0).toUpperCase() + field.slice(1)}
            </label>
            <input type="text" name={field} value={formData[field]} onChange={handleChange} className={inputClass} placeholder={`https://${field}.com/...`} />
          </div>
        ))}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Bio</label>
        <textarea
          name="bio"
          value={formData.bio}
          onChange={handleChange}
          rows={3}
          className={inputClass}
          placeholder="Tell us about yourself..."
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-teal-500 hover:bg-teal-600 disabled:bg-teal-400 text-white font-semibold py-3 rounded-xl transition-all duration-200 transform hover:scale-[1.01] active:scale-[0.99]"
      >
        {loading ? "Updating..." : "Update Profile"}
      </button>
    </form>
  );
}

export default MyProfileForm;