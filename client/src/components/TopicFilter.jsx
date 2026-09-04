import { useState } from "react";

const topics = [
  "All", "Art & Culture", "Business", "Education", "Finance", "Food",
  "Health & Lifestyle", "News", "Politics", "Science", "Sports",
  "Technology", "Travel", "Web Dev", "Others"
];

// Horizontal topic filter bar with search support
function TopicFilter({ selected, onSelect, onCustomSearch }) {
  const [customTopic, setCustomTopic] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [othersMode, setOthersMode] = useState(false);

  const handleMobileSearch = () => {
    if (customTopic.trim()) {
      onCustomSearch ? onCustomSearch(customTopic.trim()) : onSelect(customTopic.trim());
    }
    setShowSearch(false);
    setCustomTopic("");
  };

  const handleOthersSearch = () => {
    if (customTopic.trim()) {
      onCustomSearch ? onCustomSearch(customTopic.trim()) : onSelect(customTopic.trim());
      setOthersMode(false);
      setCustomTopic("");
    }
  };

  const handleOthersCancel = () => {
    setOthersMode(false);
    setCustomTopic("");
    onSelect("All");
  };

  const handleTopicClick = (topic) => {
    if (topic === "Others") {
      setOthersMode(true);
      setCustomTopic("");
    } else {
      setOthersMode(false);
      onSelect(topic);
    }
  };

  return (
    <div className="fixed top-[56px] z-20 w-full py-2.5 bg-white/95 dark:bg-gray-900/95 glass border-b border-gray-100 dark:border-gray-800 transition-colors duration-300">

      <div className="flex justify-center px-2 md:hidden">
        {!showSearch ? (
          <button
            onClick={() => setShowSearch(true)}
            className="w-full py-1.5 px-4 rounded-xl bg-teal-500 text-white text-xs font-semibold shadow-sm hover:bg-teal-600 flex items-center justify-center gap-1.5"
          >
            🔍 Search Topic
          </button>
        ) : (
          <div className="flex gap-1.5 w-full">
            <input
              type="text"
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") handleMobileSearch(); }}
              placeholder="Enter topic..."
              className="px-3 py-1.5 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-xs text-gray-800 dark:text-gray-200 rounded-xl flex-1 focus:outline-none"
              autoFocus
            />
            <button onClick={handleMobileSearch} className="px-3 py-1.5 rounded-xl bg-teal-500 text-white text-xs font-semibold hover:bg-teal-600">Go</button>
            <button onClick={() => { setShowSearch(false); setCustomTopic(""); }} className="px-2.5 py-1.5 rounded-xl bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs hover:bg-gray-300">✕</button>
          </div>
        )}
      </div>

      <div className="hidden md:block w-full px-2 sm:px-3 lg:px-4 overflow-x-auto hide-scrollbar">
        <div className="flex items-center justify-between gap-1 flex-nowrap w-full">

          {topics.map((topic) => {
            if (topic === "Others") {
              return othersMode ? (
                <div key="others-search" className="flex items-center gap-1 flex-shrink-0 animate-fade-in-up">
                  <input
                    type="text"
                    value={customTopic}
                    onChange={(e) => setCustomTopic(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") handleOthersSearch(); }}
                    placeholder="Search topic..."
                    className="px-2.5 py-1 border border-teal-300 dark:border-teal-700 bg-white dark:bg-gray-800 text-xs text-gray-800 dark:text-gray-200 rounded-xl w-36 focus:outline-none ring-1 ring-teal-400/40"
                    autoFocus
                  />
                  <button
                    onClick={handleOthersSearch}
                    className="px-2.5 py-1 rounded-xl bg-violet-500 text-white text-xs font-semibold hover:bg-violet-600 transition-colors"
                  >
                    Go
                  </button>
                  <button
                    onClick={handleOthersCancel}
                    className="px-2 py-1 rounded-xl bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <button
                  key="others-btn"
                  className={`whitespace-nowrap px-3 py-1.5 rounded-xl text-xs lg:text-sm font-medium flex-shrink-0 transition-all duration-200 ${selected === "Others"
                    ? "bg-teal-500 text-white shadow-sm shadow-teal-500/30"
                    : "bg-gray-100/90 dark:bg-gray-800/90 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
                    }`}
                  onClick={() => handleTopicClick("Others")}
                >
                  Others
                </button>
              );
            }

            return (
              <button
                key={topic}
                className={`whitespace-nowrap px-3 py-1.5 rounded-xl text-xs lg:text-sm font-medium flex-shrink-0 transition-all duration-200 ${selected === topic
                  ? "bg-teal-500 text-white shadow-sm shadow-teal-500/30"
                  : "bg-gray-100/90 dark:bg-gray-800/90 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
                  }`}
                onClick={() => handleTopicClick(topic)}
              >
                {topic}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default TopicFilter;
