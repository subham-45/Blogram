import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useTheme } from "../utils/useThemes"; 
import { FaTimes, FaBars, FaSun, FaMoon } from "react-icons/fa";
import { useUser } from "../context/userContext";

const Navbar = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const { user: currentUser, setUser } = useUser();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  
  useEffect(() => {
    setIsAuthenticated(!!currentUser);
  }, [currentUser]);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    setUser(null);
    setIsAuthenticated(false);
    navigate("/");
  };

  return (
    <>
      <nav className="fixed top-0 left-0 w-full bg-white dark:bg-gray-800 shadow-sm z-50 flex justify-between items-center px-6 py-4 transition-colors duration-300">
        <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100">
          <Link to="/home">Blogram</Link>
        </h1>

        <div className="hidden md:flex gap-6 text-gray-700 dark:text-gray-300 items-center">
          <Link to="/home" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition">Home</Link>
          <Link to="/all" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition">All Posts</Link>
          <Link to="/create" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition">Create</Link>

          {!isAuthenticated ? (
            <>
              <Link to="/register" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition">Register</Link>
              <Link to="/login" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition">Login</Link>
            </>
          ) : (
            <>
              <Link to="/profile" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition">My Profile</Link>
              <button onClick={handleLogout} className="hover:text-red-600 transition">Logout</button>
            </>
          )}

          {/* Dark theme toggle button */}
          <button onClick={toggleTheme} className="text-indigo-600 dark:text-indigo-300">
            {theme === "dark" ? <FaSun size={20} /> : <FaMoon size={20} />}
          </button>
        </div>

        {/* Sidebar toggle */}
        <button className="md:hidden text-gray-700 dark:text-gray-200 focus:outline-none" onClick={toggleSidebar}>
          {isSidebarOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
        </button>
      </nav>

      {/* Mobile sidebar */}
      <div
        className={`fixed top-0 right-0 h-full w-1/2 bg-white dark:bg-gray-800 shadow-lg transform transition-transform duration-300 ease-in-out z-50
        ${isSidebarOpen ? "translate-x-0" : "translate-x-full"}`}
      >
        <div className="flex flex-col p-6 space-y-6 mt-20 text-gray-800 dark:text-gray-100">
          <Link to="/" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition" onClick={toggleSidebar}>Home</Link>
          <Link to="/all" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition" onClick={toggleSidebar}>All Posts</Link>
          <Link to="/create" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition" onClick={toggleSidebar}>Create</Link>

          {!isAuthenticated ? (
            <>
              <Link to="/register" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition" onClick={toggleSidebar}>Register</Link>
              <Link to="/login" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition" onClick={toggleSidebar}>Login</Link>
            </>
          ) : (
            <>
              <Link to="/profile" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition" onClick={toggleSidebar}>My Profile</Link>
              <button
                onClick={() => {
                  toggleSidebar();
                  handleLogout();
                }}
                className="text-left hover:text-red-600 transition"
              >
                Logout
              </button>
            </>
          )}

          {/* Dark mode toggle in mobile sidebar */}
          <button onClick={toggleTheme} className="text-indigo-600 dark:text-indigo-300">
            {theme === "dark" ? <FaSun size={20} /> : <FaMoon size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={toggleSidebar}
        />
      )}
    </>
  );
};

export default Navbar;
