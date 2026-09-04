import { Navigate } from "react-router-dom";
import { useUser } from "../context/userContext";

// Guard route requiring active user authentication session
const ProtectedRoute = ({ children }) => {
  const { user: currentUser, isLoggingOut } = useUser();
  const token = sessionStorage.getItem("token");

  if (isLoggingOut) {
    return <Navigate to="/" replace />;
  }

  if (!currentUser && !token) {
    return <Navigate to="/login" state={{ fromProtected: true }} replace />;
  }

  if (token && !currentUser) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="inline-block w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-gray-500 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;