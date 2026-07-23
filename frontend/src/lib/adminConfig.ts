/**
 * Admin Configuration
 * Hardcoded internal credentials for development/admin access
 * NOT stored in database - defined here for security
 */

export const ADMIN_CONFIG = {
  // Internal admin credentials
  credentials: {
    email: import.meta.env.VITE_ADMIN_EMAIL || '',
    password: import.meta.env.VITE_ADMIN_PASSWORD || '',
    full_name: 'Admin User',
  },

  // Admin user details
  user: {
    id: 'admin-user-id',
    email: import.meta.env.VITE_ADMIN_EMAIL || '',
    full_name: 'Admin User',
    is_admin: true,
    created_at: '2024-01-01',
    role: 'super-admin',
  },

  // Session management
  session: {
    token: 'admin-session-token',
    storageKey: 'admin-session',
    expiresIn: 86400000, // 24 hours in milliseconds
  },

  // Verification function
  verifyCredentials: (email: string, password: string): boolean => {
    return (
      email === ADMIN_CONFIG.credentials.email &&
      password === ADMIN_CONFIG.credentials.password
    );
  },

  // Get admin user object
  getAdminUser: () => {
    return ADMIN_CONFIG.user;
  },

  // Check if user is admin by email
  isAdminEmail: (email: string): boolean => {
    return email === ADMIN_CONFIG.credentials.email;
  },
};

/**
 * Usage in Login:
 * 
 * if (ADMIN_CONFIG.verifyCredentials(email, password)) {
 *   // Grant admin access
 * }
 * 
 * Usage in Admin Pages:
 * 
 * if (ADMIN_CONFIG.isAdminEmail(userEmail)) {
 *   // User is admin
 * }
 */
