// Render read-only styled text input field
function ReadOnlyInput({ label, value }) {
  return (
    <div className="min-w-0">
      <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1 truncate">
        {label}
      </label>
      <input
        type="text"
        value={value || ""}
        readOnly
        title={value || ""}
        className="w-full min-w-0 border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700 cursor-not-allowed rounded-xl px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm text-gray-700 dark:text-gray-300 truncate"
      />
    </div>
  );
}

export default ReadOnlyInput;
