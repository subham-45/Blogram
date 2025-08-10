import { FaLinkedin, FaGithub, FaInstagram } from "react-icons/fa";

function Footer() {
  return (
    <footer className="bg-gray-800 text-gray-300 py-3 w-full">
      <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center">
        <p className="text-xs sm:text-sm text-center md:text-left">
          © 2025 Blogram. All rights reserved.{" "}
          <br className="md:hidden" />
          Created by <span className="text-indigo-400 font-semibold">Subham</span>.
        </p>
        <div className="flex space-x-4 mt-3 md:mt-0">
          <a
            href="https://www.linkedin.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-white"
          >
            <FaLinkedin size={20} className="sm:size-[22px]" />
          </a>
          <a
            href="https://github.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-white"
          >
            <FaGithub size={20} className="sm:size-[22px]" />
          </a>
          <a
            href="https://www.instagram.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-white"
          >
            <FaInstagram size={20} className="sm:size-[22px]" />
          </a>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
