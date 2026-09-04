import { FaLinkedin, FaGithub, FaInstagram } from "react-icons/fa";

// Footer component displaying copyright and social profile links
function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400 py-2 w-full border-t border-gray-800 flex-shrink-0">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-row justify-between items-center gap-2 flex-wrap">
        <p className="text-xs sm:text-sm">
          © {new Date().getFullYear()}{" "}
          <span className="font-semibold text-white">Blogram</span>
          <span className="hidden sm:inline text-gray-500"> · Crafted with ❤️ by </span>
          <span className="hidden sm:inline text-teal-400 font-medium">Subham</span>
        </p>
        <div className="flex items-center gap-2">
          {[
            { href: "https://www.linkedin.com/in/subham-pandey-b8371a280/", icon: <FaLinkedin size={15} />, label: "LinkedIn" },
            { href: "https://github.com/subham-45", icon: <FaGithub size={15} />, label: "GitHub" },
            { href: "https://www.instagram.com/pandeysubham45/", icon: <FaInstagram size={15} />, label: "Instagram" },
          ].map(({ href, icon, label }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              className="p-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-teal-400 transition-all duration-200"
            >
              {icon}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}

export default Footer;
