import { createClient } from '@supabase/supabase-js';

// Server-side Supabase client
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://placeholder-url.supabase.co';
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'placeholder-anon-key';

// Hardcoded admin credentials for development
const HARDCODED_ADMIN = {
  email: import.meta.env.VITE_ADMIN_EMAIL || '',
  password: import.meta.env.VITE_ADMIN_PASSWORD || '',
  full_name: 'Admin User',
  id: 'admin-user-id',
  is_admin: true
};

export interface User {
  id: string;
  email: string;
  full_name?: string;
  is_admin: boolean;
}

export async function getUser(): Promise<User | null> {
  try {
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get current session
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();

    if (sessionError || !session) {
      return null;
    }

    // Check if this is the hardcoded admin session
    if (session.user.email === HARDCODED_ADMIN.email) {
      return HARDCODED_ADMIN;
    }

    // Get user profile with admin status
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('id, email, full_name, is_admin')
      .eq('id', session.user.id)
      .single();

    if (userError || !userData) {
      return null;
    }

    return userData as User;
  } catch (error) {
    console.error('Auth error:', error);
    return null;
  }
}

export async function requireAuth(): Promise<User> {
  const user = await getUser();
  if (!user) {
    throw new Error('Unauthorized');
  }
  return user;
}

export async function requireAdmin(): Promise<User> {
  const user = await requireAuth();
  if (!user.is_admin) {
    throw new Error('Admin access required');
  }
  return user;
}

// Function to authenticate hardcoded admin
export async function authenticateHardcodedAdmin(email: string, password: string): Promise<User | null> {
  if (email === HARDCODED_ADMIN.email && password === HARDCODED_ADMIN.password) {
    return HARDCODED_ADMIN;
  }
  return null;
}
