import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaSearch, FaTimes } from "react-icons/fa";
import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL;

// Search users component with debounced dropdown autocompletion
function SearchUsers() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);
  const debounceRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = (value) => {
    setQuery(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (value.trim().length < 2) {
      setResults([]);
      setIsOpen(false);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const token = sessionStorage.getItem("token");
        const res = await axios.get(`${API_URL}/api/dashboard/search?q=${encodeURIComponent(value)}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setResults(res.data);
        setIsOpen(true);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 300);
  };

  const handleSelect = (username) => {
    setQuery("");
    setResults([]);
    setIsOpen(false);
    navigate(`/dashboard/${username}`);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && results.length > 0) {
      handleSelect(results[0].username);
    }
    if (e.key === "Escape") {
      setIsOpen(false);
      setQuery("");
    }
  };

  return (
    <div ref={wrapperRef} className="relative">
      <div className="flex items-center bg-gray-100 dark:bg-gray-800 rounded-xl overflow-hidden transition-all duration-200 focus-within:ring-2 focus-within:ring-teal-500/30">
        <FaSearch className="ml-3 text-gray-400 flex-shrink-0" size={14} />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Search users..."
          className="bg-transparent px-3 py-2 text-sm text-gray-800 dark:text-gray-200 w-32 lg:w-40 focus:outline-none placeholder-gray-400"
        />
        {query && (
          <button
            onClick={() => { setQuery(""); setResults([]); setIsOpen(false); }}
            className="mr-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <FaTimes size={12} />
          </button>
        )}
      </div>

      {isOpen && (
        <div className="absolute top-full mt-2 w-72 right-0 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-100 dark:border-gray-700 overflow-hidden z-50">
          {loading ? (
            <div className="p-4 text-center text-sm text-gray-400">Searching...</div>
          ) : results.length > 0 ? (
            results.map((user) => (
              <button
                key={user._id}
                onClick={() => handleSelect(user.username)}
                className="w-full text-left px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors border-b border-gray-50 dark:border-gray-700/50 last:border-0"
              >
                <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  {user.fullName || user.username}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">@{user.username}</p>
              </button>
            ))
          ) : (
            <div className="p-4 text-center text-sm text-gray-400">No users found</div>
          )}
        </div>
      )}
    </div>
  );
}

export default SearchUsers;
