import { createContext, useContext, useState } from "react";

const PostsContext = createContext();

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

export const usePosts = () => useContext(PostsContext);