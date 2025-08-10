function GoogleSignInButton() {
  return (
    <a
      href="http://localhost:3002/api/auth/google"
      className="block w-full bg-violet-600 hover:bg-violet-700 text-white font-semibold py-2 rounded mt-4 text-center"
    >
      Sign in with Google
    </a>
  );
}

export default GoogleSignInButton;
