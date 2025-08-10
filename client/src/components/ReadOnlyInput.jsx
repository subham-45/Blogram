function ReadOnlyInput({ label, value }) {
  return (
    <div>
      <label className="block font-medium text-sm text-gray-800 dark:text-gray-200">{label}</label>
      <input
        type="text"
        value={value}
        readOnly
        className="w-full border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 cursor-not-allowed rounded px-3 py-1.5 text-sm text-gray-900 dark:text-gray-100"
      />
    </div>
  );
}

export default ReadOnlyInput;
