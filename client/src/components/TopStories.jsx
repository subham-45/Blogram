import { Link } from "react-router-dom";
const API_URL = process.env.REACT_APP_API_URL;
const DEFAULT_IMAGE = "/no-image.png";
const TopStories = ({ posts }) => {
  // const imageUrl = ;
  return (
    <div className="relative w-full h-[calc(80vh)]">
      <div className="flex w-full justify-center">
        <h3 className="text-2xl font-bold mb-4 text-indigo-700 dark:text-indigo-200 sticky top-0 z-10 py-2 bg-white dark:bg-gray-900 w-full text-center">
          Top Stories
        </h3>
      </div>

      <div className="space-y-4 overflow-y-auto hide-scrollbar pr-2 h-[calc(72vh-3rem)]">
        {posts.map((post) => (
          <Link
            key={post._id}
            to={`/post/${post._id}`}
            className="flex gap-4 p-4 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm hover:shadow-md transition bg-white dark:bg-gray-800"
          >
            <img
              src={post.image ? `${API_URL}${post.image}` : DEFAULT_IMAGE}
              alt="story"
              className="w-28 h-24 object-cover rounded-lg"
            />
            <div className="flex flex-col justify-between w-full">
              <div>
                <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                  {post.topic}
                </p>
                <p className="text-md font-bold leading-snug text-gray-900 dark:text-gray-100">
                  {post.title}
                  {post.isEdited && (
                    <span className="text-xs text-gray-500 dark:text-gray-400 ml-1">
                      (Edited)
                    </span>
                  )}
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">
                  {post.body.substring(0, 80)}...
                </p>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {post.author?.username} · {new Date(post.createdAt).toDateString()}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default TopStories;
