const API_URL = process.env.REACT_APP_API_URL;

// Render Google OAuth sign-in button
function GoogleSignInButton() {
  return (
    <a
      href={`${API_URL}/api/auth/google`}
      className="block w-full bg-teal-500 hover:bg-teal-600 text-white font-semibold py-2 rounded-xl mt-4 text-center transition-all duration-200"
    >
      Sign in with Google
    </a>
  );
}

export default GoogleSignInButton;

