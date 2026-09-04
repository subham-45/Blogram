import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import { BrowserRouter } from "react-router-dom";
import { UserProvider } from './context/userContext';
import { PostsProvider } from './context/postsContext';

// Mount React root component with routers and context providers
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <BrowserRouter>
      <UserProvider>
      <PostsProvider>
        <App />
      </PostsProvider>
      </UserProvider>
    </BrowserRouter>
  </React.StrictMode>
);
