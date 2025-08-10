import { Navigate } from "react-router-dom";
import { useUser } from "../context/userContext";

const ProtectedRoute = ({ children }) => {
  const { user: currentUser } = useUser();
  const token = sessionStorage.getItem("token");

  if (!currentUser && !token) {
    return <Navigate to="/login" state={{ fromProtected: true }} replace />;
  }

  if (token && !currentUser) {
    return <div>Loading...</div>; 
  }

  return children;
};
export default ProtectedRoute;