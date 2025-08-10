function TabButton({ label, isActive, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-full font-medium transition ${
        isActive
          ? "bg-indigo-600 text-white"
          : "bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-100"
      }`}
    >
      {label.charAt(0).toUpperCase() + label.slice(1)}
    </button>
  );
}

export default TabButton;
