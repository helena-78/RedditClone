"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { getPosts, likePost, dislikePost } from "../services/api.js";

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

  const fetchPosts = async () => {
    const data = await getPosts();
    setPosts(data);
  };

  useEffect(() => {
    fetchPosts();
  }, []);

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
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "20px"
      }}>
        <h1>Posts</h1>
        <Link
          href="/create-post"
          style={{
            padding: "10px 20px",
            backgroundColor: "#007bff",
            color: "white",
            textDecoration: "none",
            borderRadius: "5px",
            fontWeight: "bold"
          }}
        >
          Create New Post
        </Link>
      </div>

      <div>
        {posts.length === 0 ? (
          <div style={{
            textAlign: "center",
            color: "#666",
            padding: "40px 0"
          }}>
            <p>No posts yet. Be the first to create one!</p>
          </div>
        ) : (
          posts.map((post) => (
            <div
              key={post.id}
              style={{
                border: "1px solid #ccc",
                margin: "10px 0",
                padding: "15px",
                borderRadius: "5px",
                backgroundColor: "var(--background)"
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
          ))
        )}
      </div>
    </div>
  );
}