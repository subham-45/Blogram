# Blogram

Blogram is a modern blogging platform built using the MERN (MongoDB, Express, React, Node.js) stack.  
It’s your personal space to write, share, and connect — with **client-side encryption** for your private posts.

## ✨ Features

- **Write & Publish Instantly** – Draft, save encrypted posts, or publish publicly in one click.
- **Client-side Encryption** – Private posts are encrypted in your browser. Only you can decrypt them.
- **Rich Text Editor + Media Upload** – Upload images with previews and rich-text formatting *(coming soon)*.
- **Voting System** – Engage with posts via upvotes and downvotes.
- **Follow Writers** – Keep track of your favorite authors.
- **Rich Profiles** – Add bios, social links, institution/company tags, and more.
- **Responsive Design** – Works seamlessly on mobile and desktop.
- **Google Sign-In** – Quickly sign in or register using your Google account.

## 🚀 Tech Stack

- **Frontend:** React, Tailwind CSS, React Router, React Icons
- **Backend:** Node.js, Express
- **Database:** MongoDB (Mongoose)
- **Authentication:** JWT + Google Sign-In (OAuth 2.0)
- **Other:** Client-side encryption for private posts

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/subham-45/Blogram.git
   ```

2. **Navigate to the project directory**
   ```bash
   cd blogram
   ```

3. **Install dependencies**
   ```bash
   cd client
   npm install
   cd ../server
   npm install
   ```

## 🛠 Usage

1. **Start the backend (Express API)**
   ```bash
   cd server
   node/nodemon run
   ```

2. **Start the frontend (React app)**
   ```bash
   cd client
   npm start
   ```

3. Open your browser at **[http://localhost:3000](http://localhost:3000)**

## ⚙ Environment Variables

Create a `.env` file in the **server** directory with:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
PORT=3002

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:5000/auth/google/callback
```

💡 *Planned Features:*
- Rich-text formatting for posts
- Profile picture uploads
