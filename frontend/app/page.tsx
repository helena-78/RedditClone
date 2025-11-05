'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  getPosts,
  logoutUser,
  togglePrivacy,
  voteOnPost,
} from '../services/api.js';
import ErrorPopup from '../components/ErrorPopup';
import SuccessPopup from '../components/SuccessPopup';
import { wsService } from '../services/websocket.js';

interface Post {
  id: number;
  author: string;
  author_display: string;
  title: string;
  content: string;
  likes: number;
  image?: string | null;
  dislikes: number;
  is_anonymous: boolean;
  status: 'public' | 'private';
}

export default function Page() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [wsConnected, setWsConnected] = useState(false);
  const router = useRouter();

  // Check authentication
  useEffect(() => {
    const token = localStorage.getItem('token');
    const username = localStorage.getItem('username');
    setCurrentUser(username);
    setIsLoggedIn(!!token);
  }, []);

  // Check for password changed success message
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('passwordChanged')) {
        setSuccessMessage('Password updated successfully!');
      }
    }
  }, []);

  const fetchPosts = async () => {
    try {
      const data = await getPosts();
      setPosts(data);
    } catch (err) {
      setError('Failed to load posts. Please try again.');
      console.error(err);
    }
  };

  // Initial fetch of posts
  useEffect(() => {
    fetchPosts();
  }, []);

  // WebSocket connection and event handlers
  useEffect(() => {
    // Connect to WebSocket
    wsService.connect('posts');
    setWsConnected(wsService.isConnected());

    // Check connection status periodically
    const checkConnection = setInterval(() => {
      setWsConnected(wsService.isConnected());
    }, 1000);

    // Handler for new posts
    const handleNewPost = (data: any) => {
      console.log('New post received:', data);
      if (data.post) {
        setPosts((prevPosts) => [data.post, ...prevPosts]);
        setSuccessMessage('New post added!');
        setTimeout(() => setSuccessMessage(''), 3000);
      }
    };

    // Handler for post updates (likes, dislikes, privacy changes)
    const handlePostUpdate = (data: any) => {
      console.log('Post updated:', data);
      if (data.post) {
        setPosts((prevPosts) =>
          prevPosts.map((post) =>
            post.id === data.post.id ? { ...post, ...data.post } : post
          )
        );
      }
    };

    // Handler for post deletion
    const handlePostDelete = (data: any) => {
      console.log('Post deleted:', data);
      if (data.post_id) {
        setPosts((prevPosts) => prevPosts.filter((post) => post.id !== data.post_id));
      }
    };

    // Register event handlers
    wsService.on('new_post', handleNewPost);
    wsService.on('post_update', handlePostUpdate);
    wsService.on('post_delete', handlePostDelete);

    // Cleanup on unmount
    return () => {
      clearInterval(checkConnection);
      wsService.off('new_post', handleNewPost);
      wsService.off('post_update', handlePostUpdate);
      wsService.off('post_delete', handlePostDelete);
      wsService.disconnect();
    };
  }, []);

  const handleVote = async (postId: number, value: 1 | -1) => {
    try {
      const updatedPost = await voteOnPost(postId, value);
      setPosts((prevPosts) =>
        prevPosts.map((post) =>
          post.id === postId
            ? { ...post, likes: updatedPost.likes, dislikes: updatedPost.dislikes }
            : post
        )
      );
    } catch (err: any) {
      if (err.response && err.response.status === 401) {
        setError('You must be logged in to vote. Please register or login.');
      } else {
        setError('Error voting on post. Try again later.');
      }
      console.error(err);
    }
  };

  const handleLike = (postId: number) => handleVote(postId, 1);
  const handleDislike = (postId: number) => handleVote(postId, -1);

  const handleTogglePrivacy = async (postId: number) => {
    try {
      const updatedPost = await togglePrivacy(postId);
      setPosts((prevPosts) =>
        prevPosts.map((post) =>
          post.id === postId ? { ...post, status: updatedPost.status } : post
        )
      );
    } catch (err) {
      setError('Error changing privacy status.');
      console.error(err);
    }
  };

  const handleLogout = () => {
    logoutUser();
    setIsLoggedIn(false);
    setCurrentUser(null);
    wsService.disconnect();
    router.push('/');
  };

  return (
    <div style={{ padding: '20px' }}>
      {error && <ErrorPopup message={error} onClose={() => setError(null)} />}
      {successMessage && (
        <SuccessPopup message={successMessage} onClose={() => setSuccessMessage('')} />
      )}

      {/* Connection Status Indicator */}
      <div
        style={{
          position: 'fixed',
          top: '10px',
          right: '10px',
          padding: '8px 12px',
          borderRadius: '5px',
          backgroundColor: wsConnected ? '#28a745' : '#dc3545',
          color: 'white',
          fontSize: '12px',
          zIndex: 1000,
        }}
      >
        {wsConnected ? '🟢 Connected' : '🔴 Disconnected'}
      </div>

      {/* Top Panel */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px',
        }}
      >
        <h1>Posts</h1>
        <div style={{ display: 'flex', gap: '10px' }}>
          {isLoggedIn ? (
            <>
              <span style={{ fontWeight: 'bold' }}>Hello, {currentUser}!</span>
              <Link
                href="/create-post"
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#6c757d',
                  color: 'white',
                  textDecoration: 'none',
                  borderRadius: '5px',
                  fontWeight: 'bold',
                }}
              >
                Create New Post
              </Link>
              <Link
                href="/change-password"
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#007bff',
                  color: 'white',
                  textDecoration: 'none',
                  borderRadius: '5px',
                  fontWeight: 'bold',
                }}
              >
                Change Password
              </Link>
              <button
                onClick={handleLogout}
                style={{
                  padding: '8px 15px',
                  backgroundColor: '#dc3545',
                  color: 'white',
                  border: 'none',
                  borderRadius: '5px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                }}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => router.push('/login')}
                style={{
                  padding: '8px 15px',
                  backgroundColor: '#007bff',
                  color: 'white',
                  border: 'none',
                  borderRadius: '5px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                }}
              >
                Login
              </button>
              <button
                onClick={() => router.push('/register')}
                style={{
                  padding: '8px 15px',
                  backgroundColor: '#28a745',
                  color: 'white',
                  border: 'none',
                  borderRadius: '5px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                }}
              >
                Register
              </button>
            </>
          )}
        </div>
      </div>

      {/* Posts List */}
      <div>
        {posts.length === 0 ? (
          <div style={{ textAlign: 'center', color: '#666', padding: '40px 0' }}>
            <p>No posts yet. Be the first to create one!</p>
          </div>
        ) : (
          posts.map((post) => (
            <div
              key={post.id}
              style={{
                border: '1px solid #ccc',
                margin: '10px auto',
                padding: '15px',
                borderRadius: '5px',
                backgroundColor: 'var(--background)',
                maxWidth: '600px',
                width: '50%',
              }}
            >
              <div
                style={{
                  fontWeight: 'bold',
                  marginBottom: '5px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                {post.author_display}
                {post.is_anonymous && <span style={{ fontSize: '14px' }}>🎭</span>}
              </div>
              {post.title && (
                <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>{post.title}</div>
              )}
              {post.content && <div style={{ marginBottom: '10px' }}>{post.content}</div>}
              {post.image && (
                <div style={{ marginBottom: '10px' }}>
                  <img
                    src={post.image}
                    alt="Post image"
                    style={{
                      maxWidth: '100%',
                      height: 'auto',
                      borderRadius: '5px',
                      display: 'block',
                    }}
                  />
                </div>
              )}
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <button
                  onClick={() => handleLike(post.id)}
                  style={{
                    padding: '5px 10px',
                    backgroundColor: '#4CAF50',
                    color: 'white',
                    border: 'none',
                    borderRadius: '3px',
                    cursor: 'pointer',
                  }}
                >
                  👍 {post.likes}
                </button>
                <button
                  onClick={() => handleDislike(post.id)}
                  style={{
                    padding: '5px 10px',
                    backgroundColor: '#f44336',
                    color: 'white',
                    border: 'none',
                    borderRadius: '3px',
                    cursor: 'pointer',
                  }}
                >
                  👎 {post.dislikes}
                </button>

                {post.author === currentUser && (
                  <button
                    onClick={() => handleTogglePrivacy(post.id)}
                    style={{
                      padding: '5px 10px',
                      backgroundColor: '#e0e0e0',
                      color: '#333',
                      border: 'none',
                      borderRadius: '3px',
                      cursor: 'pointer',
                    }}
                  >
                    {post.status === 'public' ? 'Make Private' : 'Make Public'}
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
