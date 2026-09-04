# Blogram

Blogram is a full-stack AI-powered blogging platform built with the MERN stack, enhanced with real-time updates, cloud media pipelines, intelligent tagging, and advanced caching & rate limiting.

---

## ✨ Features

* **Full-Stack CRUD & Authentication** – Create, read, update, and delete posts with **JWT** and **Google OAuth 2.0** login. Control visibility with **draft / public / private** settings.
* **Real-Time Feed & Interactions** – Live updates via **Socket.IO** – new posts, votes, and follow/unfollow actions appear instantly without refreshing the page.
* **Voting & Social Features** – Upvote/downvote posts, follow/unfollow authors, and explore paginated feeds with topic filters.
* **AI-Powered Auto-Tagging & Summarization** – Integrated with **Google Gemini API** to automatically generate contextual hashtags, concise summaries, and reading time estimates for every published article.
* **Cloud Media Pipeline** – Secure, stateless image uploads using **AWS S3 pre-signed URLs** – uploads go directly to cloud storage, eliminating server-side file handling.
* **Redis Caching & Rate Limiting** – Database query caching with pattern-based invalidation; token-bucket rate limiter (3 tiers: auth, write, global) protects against brute-force and DDoS attacks.
* **Rich User Profiles** – Dashboard with bios, social links, and activity tracking.
* **Responsive & Modern UI** – Built with **Tailwind CSS** for seamless experience on both mobile and desktop.

---

## 🚀 Tech Stack

* **Frontend:** React 19, Tailwind CSS, React Router
* **Backend:** Node.js, Express 5
* **Database:** MongoDB Atlas, Redis (Upstash)
* **Storage & CDN:** AWS S3 (pre-signed URLs)
* **Real-Time:** Socket.IO
* **AI:** Google Gemini API
* **Authentication:** JWT, Passport.js (Google OAuth 2.0)

---

## 📦 Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/subham-45/Blogram.git
   cd Blogram
   ```

2. **Install dependencies for both client and server**

   ```bash
   cd client
   npm install
   cd ../server
   npm install
   ```

---

## 🛠 Usage

1. **Set up environment variables** – create a `.env` file in the `server` directory (see below).
2. **Start the backend**

   ```bash
   cd server
   npm run dev   # or node index.js
   ```
3. **Start the frontend**

   ```bash
   cd client
   npm start
   ```
4. Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## ⚙ Environment Variables

Create a `.env` file in the **server** folder with the following keys:

```env
# MongoDB
MONGO_URI=your_mongodb_connection_string

# JWT
JWT_SECRET=your_jwt_secret

# Port
PORT=5000

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:5000/auth/google/callback

# Redis (Upstash)
REDIS_URL=your_upstash_redis_url

# AWS S3
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
AWS_REGION=your_aws_region
AWS_S3_BUCKET_NAME=your_bucket_name

# Google Gemini API
GEMINI_API_KEY=your_google_gemini_api_key
```

---

## 🤝 Contributing

Contributions are welcome! Please open an issue or submit a pull request for any improvements.

---
