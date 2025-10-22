export function sanitizeInput(input: string): string {
  return input
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

export function validateUsername(username: string): boolean {
  const usernameRegex = /^[a-zA-Z0-9_-]{3,20}$/;
  return usernameRegex.test(username);
}

export function validatePostTitle(title: string): boolean {
  return title.length >= 3 && title.length <= 200;
}

export function validatePostContent(content: string): boolean {
  return content.length <= 5000;
}

export function validatePassword(password: string): boolean {
  return password.length >= 8 && password.length <= 128;
}

export function validatePasswordStrength(password: string): { isValid: boolean; message?: string } {
  if (password.length < 8) {
    return { isValid: false, message: 'Password must be at least 8 characters long.' };
  }
  if (password.length > 128) {
    return { isValid: false, message: 'Password is too long. Maximum 128 characters.' };
  }
  return { isValid: true };
}