export function validateEmail(raw: string): string | null {
  const value = raw.trim();
  if (!value) return "Please enter your email address.";
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(value)) {
    return "Enter a valid email address (e.g. you@email.com).";
  }
  return null;
}

export function validatePhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "Please enter your mobile number.";
  if (digits.length < 10 || digits.length > 13) {
    return "Enter a valid mobile number (10–13 digits).";
  }
  return null;
}

export function validatePasswordStrength(password: string): string | null {
  if (!password) return "Please enter a password.";
  if (password.length < 8) {
    return "Password must be at least 8 characters.";
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return "Use a mix of letters and numbers for a stronger password.";
  }
  return null;
}

export function validateUsername(raw: string): string | null {
  const value = raw.trim().toLowerCase();
  if (!value) return "Username is required.";
  if (value.length < 3) return "Username must be at least 3 characters.";
  if (!/^[a-z0-9._-]+$/.test(value)) {
    return "Only lowercase letters, numbers, dots, underscores, and hyphens allowed.";
  }
  return null;
}

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

