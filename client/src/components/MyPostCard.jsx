import { Link } from "react-router-dom";

const DEFAULT_IMAGE = "/no-image.png";
const API_URL = process.env.REACT_APP_API_URL;

// Render post preview card for author dashboard
function MyPostCard({ post }) {
  const imageUrl = post.image
    ? post.image.startsWith("http")
      ? post.image
      : `${API_URL}${post.image}`
    : DEFAULT_IMAGE;

  return (
    <Link to={`/mypost/${post._id}`} className="block group h-full">
      <div className="h-full bg-white dark:bg-gray-800 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 transform hover:-translate-y-0.5 border border-gray-100 dark:border-gray-700 flex flex-col">

        <div className="overflow-hidden flex-shrink-0">
          <img
            src={imageUrl}
            alt={post.title}
            className="h-[130px] w-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        </div>

        <div className="p-3 flex flex-col flex-1">
          <div className="flex items-center gap-1.5 mb-1.5 flex-wrap">
            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-teal-100 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400 truncate max-w-[80px]">
              {post.topic}
            </span>
            {post.readingTime && (
              <span className="text-[10px] text-gray-500 dark:text-gray-400 font-medium">
                ⏱️ {post.readingTime}
              </span>
            )}
            {post.isEdited && (
              <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 ml-auto">
                Edited
              </span>
            )}
          </div>

          <h3 className="text-[13px] font-bold text-gray-900 dark:text-gray-100 line-clamp-2 leading-snug group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
            {post.title}
          </h3>

          <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1 line-clamp-2 leading-relaxed flex-1">
            {post.summary || post.body.substring(0, 100)}
          </p>

          {post.tags && post.tags.length > 0 && (
            <div className="flex gap-1 mt-1.5 flex-wrap overflow-hidden max-h-[22px]">
              {post.tags.slice(0, 2).map((t, idx) => (
                <span key={idx} className="text-[10px] px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 text-teal-600 dark:text-teal-400 rounded-md font-medium">
                  {t}
                </span>
              ))}
              {post.tags.length > 2 && (
                <span className="text-[10px] text-gray-400">+{post.tags.length - 2}</span>
              )}
            </div>
          )}

          <div className="mt-2 pt-1.5 border-t border-gray-100 dark:border-gray-700/50 flex items-center justify-between text-[10px] text-gray-400 dark:text-gray-500">
            <span className="truncate max-w-[90px] font-medium capitalize">{post.category}</span>
            <span>{new Date(post.createdAt).toLocaleDateString()}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}

export default MyPostCard;
