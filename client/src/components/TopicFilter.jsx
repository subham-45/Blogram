import { useState } from "react";

const topics = [
  "All", "Art & Culture", "Business", "Education", "Finance", "Food",
  "Health & Lifestyle", "News", "Politics", "Science", "Sports",
  "Technology", "Travel", "Web Dev", "Others"
];

function TopicFilter({ selected, onSelect }) {
  const [customTopic, setCustomTopic] = useState("");
  const [showSearch, setShowSearch] = useState(false);

  const baseButton =
    "px-4 py-2 rounded-full border text-sm transition border-gray-300 dark:border-gray-700";
  const activeButton =
    "bg-indigo-600 dark:bg-gray-500 text-white";
  const inactiveButton =
    "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800";

  const handleSearch = () => {
    if (customTopic.trim()) onSelect(customTopic.trim());
    setShowSearch(false);
  };

  return (
    <div className="fixed top-[61px] z-10 w-full pb-2 backdrop-blur-md bg-white/80 dark:bg-gray-600/80 shadow-sm transition-colors duration-300">
      <div className="flex justify-center px-2 sm:px-4 md:hidden">
        {!showSearch ? (
          <button
            onClick={() => setShowSearch(true)}
            className={`${baseButton} ${activeButton}`}
          >
            Search Topic
          </button>
        ) : (
          <div className="flex gap-2 w-full max-w-xs">
            <input
              type="text"
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSearch();
              }}
              placeholder="Enter topic"
              className="px-3 py-2 border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-800 dark:text-gray-200 rounded flex-1"
            />
            <button
              onClick={handleSearch}
              className={`${baseButton} ${activeButton}`}
            >
              Go
            </button>
          </div>
        )}
      </div>
      <div className="hidden md:flex flex-wrap gap-3 justify-start px-2 sm:px-4">
        {topics.map((topic) => (
          <button
            key={topic}
            className={`${baseButton} ${
              selected === topic ? activeButton : inactiveButton
            }`}
            onClick={() => onSelect(topic)}
          >
            {topic}
          </button>
        ))}
      </div>
    </div>
  );
}

export default TopicFilter;
