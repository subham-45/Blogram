import { createContext, useContext, useState } from "react";

const PostsContext = createContext();

// Context provider managing categorized posts state
export const PostsProvider = ({ children }) => {
    const [publicPosts, setPublicPosts] = useState([]);
    const [privatePosts, setPrivatePosts] = useState([]);
    const [draftPosts, setDraftPosts] = useState([]);

    const updatePosts = (posts) => {
        const categorized = {
            public: [],
            private: [],
            draft: [],
        };

        posts.forEach(post => {
            categorized[post.category].push(post);
        });

        setPublicPosts(categorized.public);
        setPrivatePosts(categorized.private);
        setDraftPosts(categorized.draft);
    };

    return (
        <PostsContext.Provider value={{
            publicPosts,
            privatePosts,
            draftPosts,
            updatePosts
        }}>
            {children}
        </PostsContext.Provider>
    );
};

// Custom React hook to access categorized posts context
export const usePosts = () => useContext(PostsContext);