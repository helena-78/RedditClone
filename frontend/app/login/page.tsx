'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import ErrorPopup from '../../components/ErrorPopup';
import { sanitizeInput, validateUsername } from '../../utils/sanitize';

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedUsername = username.trim();
    const trimmedPassword = password.trim();

    if (!trimmedUsername || !trimmedPassword) {
      setError('Username and password are required.');
      return;
    }

    // Validate username format
    if (!validateUsername(trimmedUsername)) {
      setError('Invalid username format.');
      return;
    }

    setIsSubmitting(true);
    try {
      // Обратите внимание: путь должен точно соответствовать backend
      // const res = await axios.post('https://django-startup-okk.cloud.ut.ee/api/login/', {
      //   username,
      //   password,
      // });
      const res = await axios.post('https://django-startup-okk.cloud.ut.ee/api/login/', {
        username: sanitizeInput(trimmedUsername),
        password: trimmedPassword,
      });

      const { access, refresh } = res.data;

      localStorage.setItem('token', access);
      localStorage.setItem('refresh_token', refresh);
      localStorage.setItem('username', sanitizeInput(trimmedUsername));

      router.push('/'); // переходим на главную
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || 'Invalid username or password.';
      setError(sanitizeInput(errorMsg));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      style={{
        maxWidth: '400px',
        margin: '80px auto',
        padding: '30px',
        border: '1px solid #ddd',
        borderRadius: '8px',
      }}
    >
      {error && <ErrorPopup message={error} onClose={() => setError(null)} />}
      <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>Login</h2>
      <form onSubmit={handleLogin}>
        <div style={{ marginBottom: '15px' }}>
          <label htmlFor="username" style={{ display: 'block', marginBottom: '5px' }}>
            Username
          </label>
          <input
            id="username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            pattern="[a-zA-Z0-9_-]{3,20}"
            minLength={3}
            maxLength={20}
            required
            title="Username must be 3-20 characters"
            style={{
              width: '100%',
              padding: '10px',
              borderRadius: '4px',
              border: '1px solid #ccc',
            }}
            disabled={isSubmitting}
          />
        </div>
        <div style={{ marginBottom: '20px' }}>
          <label htmlFor="password" style={{ display: 'block', marginBottom: '5px' }}>
            Password
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={8}
            maxLength={128}
            required
            title="Password required"
            style={{
              width: '100%',
              padding: '10px',
              borderRadius: '4px',
              border: '1px solid #ccc',
            }}
            disabled={isSubmitting}
          />
        </div>
        <button
          type="submit"
          disabled={isSubmitting}
          style={{
            width: '100%',
            padding: '12px',
            backgroundColor: isSubmitting ? '#6c757d' : '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            fontWeight: 'bold',
            cursor: isSubmitting ? 'not-allowed' : 'pointer',
          }}
        >
          {isSubmitting ? 'Logging in...' : 'Login'}
        </button>
      </form>
      <p style={{ textAlign: 'center', marginTop: '15px' }}>
        Don’t have an account?{' '}
        <a href="/register" style={{ color: '#007bff' }}>
          Register
        </a>
      </p>
    </div>
  );
}
