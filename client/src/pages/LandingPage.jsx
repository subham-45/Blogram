import { Link } from "react-router-dom";
import {
  FaPenNib,
  FaLock,
  FaVoteYea,
  FaUserFriends,
  FaUserCircle,
  FaLaptopCode,
  FaShieldAlt,
  FaRocket,
  FaSearch,
} from "react-icons/fa";
import "../LandingPage.css";

const features = [
  {
    icon: <FaPenNib className="feature-icon pen" />,
    title: "Write & Publish Instantly",
    description: "Draft, save client-encrypted posts, or publish publicly to the world with one click.",
    gradient: "from-teal-500 to-emerald-600",
  },
  {
    icon: <FaLock className="feature-icon lock" />,
    title: "Client-Side AES Encryption",
    description: "Private stories are encrypted directly in your browser. Even database admins cannot read them.",
    gradient: "from-purple-500 to-violet-600",
  },
  {
    icon: <FaLaptopCode className="feature-icon laptop" />,
    title: "Rich Media & Formatting",
    description: "Upload cover images, preview changes instantly, and manage publication states flexibly.",
    gradient: "from-cyan-500 to-teal-600",
  },
  {
    icon: <FaVoteYea className="feature-icon vote" />,
    title: "Live Real-Time Voting",
    description: "Community-driven content ranking with instant WebSocket voting updates.",
    gradient: "from-emerald-500 to-teal-600",
  },
  {
    icon: <FaUserFriends className="feature-icon friends" />,
    title: "Live Follow System",
    description: "Follow your favorite authors and watch follower counts change in real-time.",
    gradient: "from-violet-500 to-purple-600",
  },
  {
    icon: <FaUserCircle className="feature-icon user" />,
    title: "Rich Author Profiles",
    description: "Showcase your bio, institution, social links, and organized post portfolio.",
    gradient: "from-rose-500 to-pink-600",
  },
];

const steps = [
  {
    step: "01",
    title: "Create an Account",
    desc: "Sign up in seconds or connect instantly with Google OAuth.",
    icon: <FaRocket className="text-teal-500" />,
  },
  {
    step: "02",
    title: "Draft & Encrypt",
    desc: "Write your thoughts. Keep them confidential with client-side AES or save as draft.",
    icon: <FaShieldAlt className="text-violet-500" />,
  },
  {
    step: "03",
    title: "Share & Connect",
    desc: "Publish publicly, get upvoted, gain followers, and explore topics.",
    icon: <FaSearch className="text-cyan-500" />,
  },
];

// Landing page highlighting platform features, workflow steps, and call to action
function LandingPage() {
  return (
    <div className="min-h-screen w-full relative overflow-hidden bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      <div className="absolute top-20 left-1/4 w-96 h-96 bg-teal-400/20 dark:bg-teal-500/10 rounded-full blur-3xl pointer-events-none animate-float" />
      <div className="absolute top-80 right-1/4 w-96 h-96 bg-violet-400/20 dark:bg-violet-500/10 rounded-full blur-3xl pointer-events-none animate-float-delayed" />
      <div className="absolute bottom-40 left-1/3 w-80 h-80 bg-cyan-400/15 dark:bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10">
        <section className="flex items-center justify-center min-h-[85vh] px-4 pt-28 pb-12 text-center">
          <div className="max-w-4xl mx-auto animate-fade-in-up">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-teal-50 dark:bg-teal-900/30 border border-teal-200 dark:border-teal-700/50 mb-6 text-sm font-semibold text-teal-700 dark:text-teal-300 shadow-sm">
              <span className="flex h-2 w-2 rounded-full bg-teal-500 animate-ping" />
              ✨ Real-time · Secure · Modern Blogging Platform
            </div>

            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black mb-6 text-gray-900 dark:text-white leading-tight tracking-tight">
              Share Your Thoughts with{" "}
              <span className="gradient-text">Blogram</span>
            </h1>

            <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-300 mb-10 max-w-2xl mx-auto leading-relaxed">
              A modern, decentralized-inspired blogging sanctuary. Publish public articles, 
              keep encrypted personal journals, and connect in real-time with curious minds.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link
                to="/register"
                className="w-full sm:w-auto bg-teal-500 hover:bg-teal-600 text-white font-bold px-8 py-4 rounded-2xl transition-all duration-200 transform hover:scale-[1.03] active:scale-[0.98] shadow-lg shadow-teal-500/25 text-base"
              >
                Get Started Free →
              </Link>
              <Link
                to="/all"
                className="w-full sm:w-auto bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-200 px-8 py-4 rounded-2xl hover:bg-gray-50 dark:hover:bg-gray-750 font-bold transition-all duration-200 shadow-sm hover:shadow text-base"
              >
                Explore Posts 📖
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto mt-16 p-4 rounded-2xl bg-white/70 dark:bg-gray-800/70 glass border border-gray-100 dark:border-gray-700/50 shadow-sm">
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-teal-600 dark:text-teal-400">100%</div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Encrypted Privacy</div>
              </div>
              <div className="border-x border-gray-200 dark:border-gray-700">
                <div className="text-2xl sm:text-3xl font-extrabold text-violet-600 dark:text-violet-400">Live</div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Socket Feeds</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-cyan-600 dark:text-cyan-400">15+</div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Diverse Topics</div>
              </div>
            </div>
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
          <div className="text-center mb-12">
            <h2 className="text-xs font-bold uppercase tracking-widest text-teal-600 dark:text-teal-400 mb-2">
              Simple Workflow
            </h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white">
              How Blogram Works
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((s, idx) => (
              <div
                key={s.step}
                className="relative bg-white dark:bg-gray-800/90 rounded-2xl p-6 sm:p-8 border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="text-4xl font-black text-gray-200 dark:text-gray-700 font-mono">
                    {s.step}
                  </span>
                  <div className="text-2xl p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50">
                    {s.icon}
                  </div>
                </div>
                <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                  {s.title}
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
          <div className="text-center mb-12 sm:mb-16">
            <h2 className="text-xs font-bold uppercase tracking-widest text-teal-600 dark:text-teal-400 mb-2">
              Features
            </h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white">
              Built for Writers, Readers & Thinkers
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 stagger-children">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="bg-white dark:bg-gray-800/90 glass p-6 sm:p-7 rounded-2xl shadow-sm hover:shadow-xl transform hover:-translate-y-1.5 transition-all duration-300 text-left border border-gray-100 dark:border-gray-700 group"
              >
                <div className={`inline-flex p-3.5 rounded-2xl bg-gradient-to-br ${feature.gradient} text-white text-2xl mb-5 group-hover:scale-110 transition-transform duration-300 shadow-md`}>
                  {feature.icon}
                </div>
                <h4 className="text-lg font-bold mb-2 text-gray-900 dark:text-gray-100">
                  {feature.title}
                </h4>
                <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="max-w-5xl mx-auto px-4 sm:px-6 py-12 mb-16">
          <div className="rounded-3xl bg-gradient-to-r from-teal-500 via-teal-600 to-violet-600 p-8 sm:p-12 text-center text-white shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 -mt-10 -mr-10 w-48 h-48 bg-white/10 rounded-full blur-2xl pointer-events-none" />
            <h3 className="text-3xl sm:text-4xl font-extrabold mb-4">
              Ready to Share Your Voice?
            </h3>
            <p className="text-white/90 text-base sm:text-lg max-w-xl mx-auto mb-8">
              Join Blogram today and enjoy secure writing with complete peace of mind.
            </p>
            <Link
              to="/register"
              className="inline-block bg-white text-teal-700 font-bold px-8 py-3.5 rounded-xl hover:bg-gray-100 transition-all duration-200 transform hover:scale-[1.03] active:scale-[0.98] shadow-lg shadow-black/10"
            >
              Create Free Account
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

export default LandingPage;
