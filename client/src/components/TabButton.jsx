// Render styled navigation tab button
function TabButton({ label, isActive, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
        isActive
          ? "bg-teal-500 text-white shadow-md shadow-teal-200 dark:shadow-teal-900/30"
          : "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
      }`}
    >
      {label.charAt(0).toUpperCase() + label.slice(1)}
    </button>
  );
}

export default TabButton;
