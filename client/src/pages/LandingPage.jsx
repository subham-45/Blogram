import { Link } from "react-router-dom";
import {
  FaPenNib,
  FaLock,
  FaVoteYea,
  FaUserFriends,
  FaUserCircle,
  FaLaptopCode,
} from "react-icons/fa";
import "../LandingPage.css";

function LandingPage() {
  return (
    <div className="min-h-screen w-full relative overflow-hidden">
      <div className="absolute inset-0 z-0 bg-gradient-to-br from-blue-500 via-purple-400 to-pink-600 bg-[length:200%_200%] animate-bg-move transition-opacity duration-500 ease-in-out opacity-100 dark:opacity-0" />
      <div className="absolute inset-0 z-0 bg-gradient-to-br from-gray-800 via-gray-900 to-black transition-opacity duration-500 ease-in-out opacity-0 dark:opacity-100" />
      <div className="absolute inset-0 bg-black opacity-20 z-0"></div>

      <div className="relative z-10 text-gray-800 dark:text-white">
        <section className="flex items-center justify-center min-h-[70vh] px-4 pt-24 text-center">
          <div className="bg-indigo-100 dark:bg-gray-800 bg-opacity-90 dark:bg-opacity-80 p-6 sm:p-10 rounded-3xl shadow-2xl max-w-3xl w-full backdrop-blur-md">
            <h1 className="text-3xl sm:text-5xl font-extrabold mb-6">
              Welcome to{" "}
              <span className="text-indigo-600 dark:text-indigo-400">Blogram</span>
            </h1>
            <p className="text-base sm:text-lg text-gray-700 dark:text-gray-300 mb-8">
              Your personal space to write, share, and connect. Publish stories,
              ideas, insights — public or private — securely encrypted just for you.
            </p>
            <div className="flex flex-col sm:flex-row sm:space-x-4 space-y-4 sm:space-y-0 justify-center">
              <Link
                to="/login"
                className="bg-indigo-600 text-white font-semibold px-6 py-3 rounded-lg hover:bg-indigo-700 transition text-center"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="border border-green-600 text-white px-6 py-3 rounded-lg bg-green-600 hover:bg-green-700 hover:text-white font-semibold transition text-center"
              >
                Register
              </Link>
            </div>
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
          <h2 className="text-2xl sm:text-4xl font-bold text-center mb-12 sm:mb-16">
            Why Choose Blogram?
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            <Feature
              icon={<FaPenNib className="feature-icon pen" />}
              title="Write & Publish Instantly"
              description="Draft, save encrypted posts, or publish publicly in one click."
              bg="bg-blue-100"
            />
            <Feature
              icon={<FaLock className="feature-icon lock" />}
              title="Client-side Encryption"
              description="Private posts are encrypted right in your browser. Only you can decrypt them."
              bg="bg-purple-100"
            />
            <Feature
              icon={<FaLaptopCode className="feature-icon laptop" />}
              title="Text Editor + Media Upload"
              description="Upload images with previews and rich-text formatting (coming soon)."
              bg="bg-pink-100"
            />
            <Feature
              icon={<FaVoteYea className="feature-icon vote" />}
              title="Voting System"
              description="Engage with content via an upvote/downvote mechanism."
              bg="bg-yellow-100"
            />
            <Feature
              icon={<FaUserFriends className="feature-icon friends" />}
              title="Follow Writers"
              description="Follow authors and get notified when they post publicly."
              bg="bg-green-100"
            />
            <Feature
              icon={<FaUserCircle className="feature-icon user" />}
              title="Rich Profiles"
              description="Add bios, social links, institution tags, and soon profile pictures."
              bg="bg-red-100"
            />
          </div>
        </section>
      </div>
    </div>
  );
}

function Feature({ icon, title, description, bg }) {
  return (
    <div
      className={`${bg} dark:bg-gray-800 p-6 rounded-2xl shadow-md hover:shadow-2xl transform hover:scale-[1.03] transition duration-300 ease-in-out text-center border dark:border-gray-700`}
    >
      <div className="text-4xl sm:text-5xl mb-4 mx-auto">{icon}</div>
      <h3 className="text-lg sm:text-2xl font-bold mb-2">{title}</h3>
      <p className="text-gray-600 dark:text-gray-300 text-sm sm:text-base">{description}</p>
    </div>
  );
}

export default LandingPage;
