import PostCard from "./PostCard";

function PostGrid({ posts }) {
  return (
    <div className="grid gap-8">
      {posts.map((post) => (
        <PostCard key={post._id} post={post} />
      ))}
    </div>
  );
}

export default PostGrid;
