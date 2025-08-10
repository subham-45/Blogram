import { Routes, Route } from "react-router-dom";
import CreatePost from "./pages/CreatePost";
import PostPage from "./pages/PostPage";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Navbar from "./components/Navbar";
import Dashboard from "./pages/Dashboard";
import EditPost from "./pages/EditPost";
import MyProfile from "./pages/MyProfile";
import MyPostPage from "./pages/MyPostPage";
import LandingPage from "./pages/LandingPage";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import GoogleAuth from "./pages/GoogleAuth";
import AllPosts from "./pages/AllPosts";

function App() {

  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-gray-700">
      <Navbar />
      <div className="flex-1 h-[100]">
        <Routes>
          <Route path="/home" element={<LandingPage />} />
          <Route path="/" element={<LandingPage />} />
          <Route path="/all" element={<AllPosts />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/google-auth" element={<GoogleAuth />} />
          <Route path="/create" element={<ProtectedRoute><CreatePost /></ProtectedRoute>} />
          <Route path="/dashboard/:username" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><MyProfile /></ProtectedRoute>} />
          <Route path="/edit/:id" element={<ProtectedRoute><EditPost /></ProtectedRoute>} />
          <Route path="/mypost/:id" element={<ProtectedRoute><MyPostPage /></ProtectedRoute>} />
          <Route path="/post/:id" element={<ProtectedRoute><PostPage /></ProtectedRoute>} />
        </Routes>
      </div>
      <Footer />
    </div>
  );
}

export default App;
