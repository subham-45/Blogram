import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useTheme } from "../utils/useThemes"; 
import { FaTimes, FaBars, FaSun, FaMoon } from "react-icons/fa";
import { useUser } from "../context/userContext";
import SearchUsers from "./SearchUsers";

// Navigation bar component with responsive drawer, user search, and theme toggle
const Navbar = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user: currentUser, logout } = useUser();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  useEffect(() => {
    setIsAuthenticated(!!currentUser);
  }, [currentUser]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  const handleLogout = () => {
    setIsSidebarOpen(false);
    logout();
  };

  const navLinkClass = "hover:text-teal-600 dark:hover:text-teal-400 transition-colors duration-200 font-medium text-sm flex items-center gap-1.5";

  return (
    <>
      <nav className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
        scrolled
          ? "bg-white/80 dark:bg-gray-900/80 glass shadow-lg"
          : "bg-white dark:bg-gray-900 shadow-sm"
      } flex justify-between items-center px-4 sm:px-6 py-3`}>
        <h1 className="text-xl font-extrabold">
          <Link to="/home" className="gradient-text">Blogram</Link>
        </h1>

        <div className="hidden md:flex gap-3.5 lg:gap-5 text-gray-600 dark:text-gray-300 items-center">
          <Link to="/home" className={navLinkClass}>
            <span>🏠</span> Home
          </Link>
          <Link to="/all" className={navLinkClass}>
            <span>📚</span> All Posts
          </Link>
          <Link to="/create" className={navLinkClass}>
            <span>✏️</span> Create
          </Link>

          {isAuthenticated && <SearchUsers />}

          {!isAuthenticated ? (
            <>
              <Link to="/register" className={navLinkClass}>
                <span>🙋</span> Register
              </Link>
              <Link
                to="/login"
                className="bg-teal-500 hover:bg-teal-600 text-white px-3.5 py-1.5 rounded-xl text-sm font-semibold transition-all duration-200 transform hover:scale-[1.02] flex items-center gap-1.5 shadow-sm"
              >
                <span>🔑</span> Login
              </Link>
            </>
          ) : (
            <>
              <Link to="/profile" className={navLinkClass}>
                <span>👤</span> My Profile
              </Link>
              <button
                onClick={handleLogout}
                className="text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300 transition-colors font-medium text-sm flex items-center gap-1.5"
              >
                <span>🚪</span> Logout
              </button>
            </>
          )}

          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl bg-gray-100 dark:bg-gray-800 text-teal-600 dark:text-teal-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all duration-200"
            aria-label="Toggle Theme"
          >
            {theme === "dark" ? <FaSun size={15} /> : <FaMoon size={15} />}
          </button>
        </div>

        <button
          className="md:hidden text-gray-700 dark:text-gray-200 focus:outline-none p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          onClick={toggleSidebar}
          aria-label="Toggle navigation menu"
        >
          {isSidebarOpen ? <FaTimes size={20} /> : <FaBars size={20} />}
        </button>
      </nav>

      <div
        className={`fixed top-0 right-0 h-full w-[75vw] max-w-[300px] z-50
          transform transition-transform duration-300 ease-in-out
          ${isSidebarOpen ? "translate-x-0" : "translate-x-full"}
          backdrop-blur-2xl bg-white/90 dark:bg-gray-900/90
          border-l border-white/40 dark:border-gray-700/60
          shadow-[-8px_0_40px_rgba(0,0,0,0.2)]`}
      >
        <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-gray-200/60 dark:border-gray-700/60">
          <span className="text-lg font-extrabold gradient-text">Blogram</span>
          <button
            onClick={toggleSidebar}
            className="p-1.5 rounded-lg bg-gray-100/80 dark:bg-gray-800/80 text-gray-500 dark:text-gray-400 hover:text-teal-500 transition-colors"
          >
            <FaTimes size={18} />
          </button>
        </div>

        <div className="flex flex-col px-4 py-4 gap-1 overflow-y-auto max-h-[calc(100vh-140px)]">
          {isAuthenticated && (
            <div className="mb-2">
              <SearchUsers />
            </div>
          )}

          {[
            { to: "/home", label: "🏠  Home" },
            { to: "/all",   label: "📚  All Posts" },
            { to: "/create",label: "✏️  Create" },
          ].map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              onClick={toggleSidebar}
              className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold text-gray-700 dark:text-gray-200 hover:bg-teal-50 dark:hover:bg-teal-900/20 hover:text-teal-600 dark:hover:text-teal-400 transition-all duration-200"
            >
              {label}
            </Link>
          ))}

          <div className="my-2 border-t border-gray-200/70 dark:border-gray-700/60" />

          {!isAuthenticated ? (
            <>
              <Link
                to="/register"
                onClick={toggleSidebar}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold text-gray-700 dark:text-gray-200 hover:bg-teal-50 dark:hover:bg-teal-900/20 hover:text-teal-600 dark:hover:text-teal-400 transition-all duration-200"
              >
                🙋  Register
              </Link>
              <Link
                to="/login"
                onClick={toggleSidebar}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold bg-teal-500 text-white hover:bg-teal-600 transition-all duration-200 mt-1 shadow-sm"
              >
                🔑  Login
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/profile"
                onClick={toggleSidebar}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold text-gray-700 dark:text-gray-200 hover:bg-teal-50 dark:hover:bg-teal-900/20 hover:text-teal-600 dark:hover:text-teal-400 transition-all duration-200"
              >
                👤  My Profile
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 transition-all duration-200 w-full text-left mt-1"
              >
                🚪  Logout
              </button>
            </>
          )}
        </div>

        <div className="absolute bottom-6 left-0 right-0 px-5">
          <div className="flex items-center justify-between p-3 rounded-2xl bg-gray-100/80 dark:bg-gray-800/60 border border-gray-200/60 dark:border-gray-700/60">
            <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              {theme === "dark" ? "Dark mode" : "Light mode"}
            </span>
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl bg-white dark:bg-gray-700 shadow-sm text-teal-600 dark:text-teal-400 hover:scale-110 transition-all duration-200"
            >
              {theme === "dark" ? <FaSun size={15} /> : <FaMoon size={15} />}
            </button>
          </div>
        </div>
      </div>

      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden transition-opacity"
          onClick={toggleSidebar}
        />
      )}
    </>
  );
};

export default Navbar;
