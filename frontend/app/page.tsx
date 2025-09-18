"use client";

import { useState, useEffect } from "react";
import { createPost, getPosts, likePost, dislikePost } from "../services/api.js";

interface Post {
  id: number;
  username: string;
  title: string;
  content: string;
  likes: number;
  dislikes: number;
}

export default function Page() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [content, setContent] = useState<string>("");
  const [title, setTitle] = useState<string>("");
  const [username, setUsername] = useState<string>("");

  const fetchPosts = async () => {
    const data = await getPosts();
    setPosts(data);
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!content) return;
    if (!title) return;

    await createPost(username, title, content);
    setContent("");
    setTitle("");
    setUsername("");
    fetchPosts();
  };

  const handleLike = async (postId: number) => {
    try {
      const updatedPost = await likePost(postId);
      // Update the specific post in the state
      setPosts(prevPosts =>
        prevPosts.map(post =>
          post.id === postId ? updatedPost : post
        )
      );
    } catch (error) {
      console.error("Error liking post:", error);
    }
  };

  const handleDislike = async (postId: number) => {
    try {
      const updatedPost = await dislikePost(postId);
      // Update the specific post in the state
      setPosts(prevPosts =>
        prevPosts.map(post =>
          post.id === postId ? updatedPost : post
        )
      );
    } catch (error) {
      console.error("Error disliking post:", error);
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1>Create a Post</h1>
      <form onSubmit={handleSubmit}>
        <div>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Your name..."
            style={{ marginBottom: "10px", padding: "5px" }}
          />
        </div>
          <div>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title..."
            style={{ marginBottom: "10px", padding: "5px" }}
          />
        </div>
        <div>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={4}
            cols={50}
            placeholder="Write your thoughts..."
            style={{ marginBottom: "10px" }}
          />
        </div>
        <button type="submit">Submit</button>
      </form>

      <h2>Posts</h2>
      <div>
        {posts.map((post) => (
          <div
            key={post.id}
            style={{
              border: "1px solid #ccc",
              margin: "10px",
              padding: "15px",
              borderRadius: "5px"
            }}
          >
            <div style={{ fontWeight: "bold", marginBottom: "5px" }}>
              {post.username}
            </div>
              <div style={{ fontWeight: "bold", marginBottom: "5px" }}>
              {post.title}
            </div>
            <div style={{ marginBottom: "10px" }}>
              {post.content}
            </div>
            <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
              <button
                onClick={() => handleLike(post.id)}
                style={{
                  padding: "5px 10px",
                  backgroundColor: "#4CAF50",
                  color: "white",
                  border: "none",
                  borderRadius: "3px",
                  cursor: "pointer"
                }}
              >
                👍 {post.likes}
              </button>
              <button
                onClick={() => handleDislike(post.id)}
                style={{
                  padding: "5px 10px",
                  backgroundColor: "#f44336",
                  color: "white",
                  border: "none",
                  borderRadius: "3px",
                  cursor: "pointer"
                }}
              >
                👎 {post.dislikes}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}