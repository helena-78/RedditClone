'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createPost } from '../../services/api.js';
import ErrorPopup from '../../components/ErrorPopup';

export default function CreatePostPage() {
  const [content, setContent] = useState<string>('');
  const [username, setUsername] = useState<string>('');
  const [title, setTitle] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [image, setImage] = useState<File | null>(null);

  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // if (!username.trim() && !title.trim() && !content.trim() && !image) return;
    if (!title.trim()) {
      setError('Title is required.');
      return;
    }
    if (!content.trim() && !image) {
      setError('Please add text or an image to create a post.');
      return;
    }
    // if (!content.trim()) {
    //   setError('Content cannot be empty.');
    //   return;
    // }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      if (username.trim()) formData.append('username', username.trim());
      if (title.trim()) formData.append('title', title.trim());
      if (content.trim()) formData.append('content', content.trim());
      if (image) formData.append('image', image);

      await createPost(formData);

      // Reset form
      setContent('');
      setTitle('');
      setUsername('');
      setImage(null);
      router.push('/');
    } catch (err) {
      setError('Error creating post. Please try again.');
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto' }}>
      {error && <ErrorPopup message={error} onClose={() => setError(null)} />}

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px',
        }}
      >
        <h1>Create a Post</h1>
        <Link
          href="/"
          style={{
            padding: '8px 16px',
            backgroundColor: '#6c757d',
            color: 'white',
            textDecoration: 'none',
            borderRadius: '3px',
          }}
        >
          ← Back to Posts
        </Link>
      </div>

      <form
        onSubmit={handleSubmit}
        style={{
          backgroundColor: 'var(--background)',
          padding: '30px',
          borderRadius: '8px',
          border: '1px solid #dee2e6',
        }}
      >
        <div style={{ marginBottom: '20px' }}>
          <label
            htmlFor="username"
            style={{
              display: 'block',
              marginBottom: '8px',
              fontWeight: 'bold',
              color: '#333',
            }}
          >
            Your Name:
          </label>
          <input
            id="username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter your name..."
            style={{
              width: '100%',
              padding: '10px',
              borderRadius: '4px',
              border: '1px solid #ccc',
              fontSize: '16px',
            }}
            disabled={isSubmitting}
          />
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label
            htmlFor="title"
            style={{
              display: 'block',
              marginBottom: '8px',
              fontWeight: 'bold',
              color: '#333',
            }}
          >
            Title:
          </label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter post title..."
            style={{
              width: '100%',
              padding: '10px',
              borderRadius: '4px',
              border: '1px solid #ccc',
              fontSize: '16px',
            }}
            disabled={isSubmitting}
            //required
          />
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label
            htmlFor="content"
            style={{
              display: 'block',
              marginBottom: '8px',
              fontWeight: 'bold',
              color: '#333',
            }}
          >
            Your Post:
          </label>
          <textarea
            id="content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={6}
            placeholder="Write your thoughts..."
            style={{
              width: '100%',
              padding: '10px',
              borderRadius: '4px',
              border: '1px solid #ccc',
              fontSize: '16px',
              resize: 'vertical',
            }}
            disabled={isSubmitting}
            //required
          />
        </div>
        <div style={{ marginBottom: '20px' }}>
          <label htmlFor="image">Image (optional):</label>
          <input
            id="image"
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file && file.size > 2 * 1024 * 1024) {
                // 2 MB
                setError('Image is too large. Maximum size is 2MB.');
                e.target.value = '';
              } else {
                setImage(file || null);
              }
            }}
            disabled={isSubmitting}
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          style={{
            padding: '12px 30px',
            backgroundColor: isSubmitting ? '#6c757d' : '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            fontSize: '16px',
            fontWeight: 'bold',
            cursor: isSubmitting ? 'not-allowed' : 'pointer',
            // opacity: !content.trim() || !title.trim() ? 0.6 : 1,
          }}
        >
          {isSubmitting ? 'Creating Post...' : 'Create Post'}
        </button>
      </form>
    </div>
  );
}
