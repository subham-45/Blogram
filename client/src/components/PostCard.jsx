import { Link } from "react-router-dom";

const API_URL = process.env.REACT_APP_API_URL;
const DEFAULT_IMAGE = "/no-image.png";

function PostCard({ post }) {
  const imageUrl = post.image ? `${API_URL}${post.image}` : DEFAULT_IMAGE;

  return (
    <Link to={`/post/${post._id}`} className="block">
      <img
        src={imageUrl}
        alt={post.title}
        className="rounded mb-2 h-[30vh] w-full object-contain dark:bg-gray-800 bg-white"
      />
      <p className="text-sm text-indigo-600 dark:text-indigo-400">{post.topic}</p>
      <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
        {post.title}{" "}
        {post.isEdited && (
          <span className="text-sm text-gray-500 dark:text-gray-400">(Edited)</span>
        )}
      </h3>
      <p className="text-sm text-gray-600 dark:text-gray-100 mt-1">
        {post.body.substring(0, 100)}...
      </p>
    </Link>
  );
}

export default PostCard;
