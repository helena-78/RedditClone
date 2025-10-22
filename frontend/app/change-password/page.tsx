'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { changePassword } from '@/services/api.js';
import { sanitizeInput, validatePasswordStrength } from '@/utils/sanitize';

const ChangePasswordPage = () => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setError('');

    // Trim inputs
    const trimmedCurrent = currentPassword.trim();
    const trimmedNew = newPassword.trim();
    const trimmedConfirm = confirmPassword.trim();

    // Validate current password
    if (!trimmedCurrent) {
      setError('Current password is required.');
      return;
    }

    // Validate new password
    const passwordValidation = validatePasswordStrength(trimmedNew);
    if (!passwordValidation.isValid) {
      setError(passwordValidation.message || 'Invalid password.');
      return;
    }

    // Check if passwords match
    if (trimmedNew !== trimmedConfirm) {
      setError('New passwords do not match.');
      return;
    }

    // Check if new password is different from current
    if (trimmedCurrent === trimmedNew) {
      setError('New password must be different from current password.');
      return;
    }

    try {
      const res = await changePassword(trimmedCurrent, trimmedNew);
      console.log('Success:', res);
      // Sanitize success message from backend
      setMessage(sanitizeInput(res.detail));
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');

      // Redirect after short delay to show message
      setTimeout(() => {
        router.push('/?passwordChanged=1');
      }, 1500);
    } catch (err: any) {
      console.error('Full error:', err);
      console.error('Error response:', err.response);
      if (err.response?.data) {
        // Sanitize all error messages from backend
        const errorMsg =
          err.response.data.current_password ||
          err.response.data.new_password ||
          'Error changing password.';
        setError(sanitizeInput(errorMsg));
      } else {
        setError(sanitizeInput(err.message || 'Network error.'));
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        <h2 className="text-2xl font-bold mb-6 text-center">Change Password</h2>

        {message && <div className="mb-4 p-2 bg-green-100 text-green-700 rounded">{message}</div>}
        {error && <div className="mb-4 p-2 bg-red-100 text-red-700 rounded">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block mb-1 font-medium">Current Password</label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
              minLength={8}
              maxLength={128}
              required
              autoComplete="current-password"
            />
          </div>

          <div>
            <label className="block mb-1 font-medium">New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
              minLength={8}
              maxLength={128}
              required
              autoComplete="new-password"
              title="Password must be at least 8 characters"
            />
          </div>

          <div>
            <label className="block mb-1 font-medium">Confirm New Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
              minLength={8}
              maxLength={128}
              required
              autoComplete="new-password"
              title="Re-enter your new password"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-blue-500 text-white font-medium py-2 rounded hover:bg-blue-600 transition-colors"
          >
            Change Password
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChangePasswordPage;
