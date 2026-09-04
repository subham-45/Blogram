import PostCard from "./PostCard";

// Render responsive grid layout of post cards
function PostGrid({ posts }) {
  if (posts.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-4xl mb-3">📝</p>
        <p className="text-lg font-medium text-gray-500 dark:text-gray-400">No posts yet</p>
        <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">Check back later for new stories</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 stagger-children">
      {posts.map((post) => (
        <PostCard key={post._id} post={post} />
      ))}
    </div>
  );
}

export default PostGrid;
