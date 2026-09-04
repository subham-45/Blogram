import { Link } from "react-router-dom";
const API_URL = process.env.REACT_APP_API_URL;
const DEFAULT_IMAGE = "/no-image.png";

// Render sidebar widget displaying recent top stories
const TopStories = ({ posts }) => {
  if (!posts || posts.length === 0) {
    return (
      <div className="text-center py-8 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6">
        <p className="text-gray-500 dark:text-gray-400 text-sm">No stories yet</p>
      </div>
    );
  }

  return (
    <div className="relative w-full pr-0 mr-0">
      <h3 className="text-lg font-extrabold mb-4 text-gray-900 dark:text-gray-100 sticky top-0 z-10 py-3 bg-gray-50 dark:bg-gray-900">
        🔥 Top Stories
      </h3>

      <div className="space-y-3 overflow-y-auto hide-scrollbar max-h-[calc(80vh-4rem)]">
        {posts.map((post) => (
          <Link
            key={post._id}
            to={`/post/${post._id}`}
            className="flex gap-3.5 p-3 border border-gray-100 dark:border-gray-700 rounded-xl hover:shadow-md transition-all duration-300 bg-white dark:bg-gray-800 group hover:-translate-y-0.5"
          >
            <img
              src={
                post.image
                  ? post.image.startsWith("http")
                    ? post.image
                    : `${API_URL}${post.image}`
                  : DEFAULT_IMAGE
              }
              alt="story"
              className="w-20 h-20 object-cover rounded-xl flex-shrink-0 group-hover:scale-105 transition-transform duration-300 bg-gray-100 dark:bg-gray-900"
              loading="lazy"
            />
            <div className="flex flex-col justify-between min-w-0 flex-1">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-semibold text-teal-600 dark:text-teal-400 truncate">
                    {post.topic}
                  </span>
                  {post.isEdited && (
                    <span className="text-[10px] text-gray-400">(Edited)</span>
                  )}
                </div>
                <p className="text-sm font-bold leading-snug text-gray-900 dark:text-gray-100 mt-0.5 line-clamp-2 group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
                  {post.title}
                </p>
              </div>
              <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1">
                {post.author?.username} · {new Date(post.createdAt).toLocaleDateString()}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default TopStories;
