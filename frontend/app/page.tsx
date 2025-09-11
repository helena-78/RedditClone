"use client";

import { useState, useEffect } from "react";
import axios from "axios";

interface Post {
  id: number;
  content: string;
  created_at: string;
}

export default function Page() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [content, setContent] = useState<string>("");

  const fetchPosts = async () => {
    const res = await axios.get<Post[]>("http://localhost:8000/api/posts/");
    setPosts(res.data);
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!content) return;

    await axios.post("http://localhost:8000/api/posts/", { content });
    setContent("");
    fetchPosts();
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1>Create a Post</h1>
      <form onSubmit={handleSubmit}>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={4}
          cols={50}
          placeholder="Write your thoughts..."
        />
        <br />
        <button type="submit">Submit</button>
      </form>

      <h2>Posts</h2>
      <div>
        {posts.map((post) => (
          <div
            key={post.id}
            style={{ border: "1px solid #ccc", margin: "10px", padding: "10px" }}
          >
            {post.content}
          </div>
        ))}
      </div>
    </div>
  );
}
