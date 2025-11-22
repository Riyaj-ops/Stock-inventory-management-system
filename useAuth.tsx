import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { apiCall } from '../utils/api';

// Create singleton Supabase client
let supabaseClient: ReturnType<typeof createClient> | null = null;

function getSupabaseClient() {
  if (!supabaseClient) {
    supabaseClient = createClient(
      `https://${projectId}.supabase.co`,
      publicAnonKey
    );
  }
  return supabaseClient;
}

interface User {
  id: string;
  email: string;
  name: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  accessToken: string | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, name: string) => Promise<void>;
  logout: () => void;
  resetPassword: (email: string, otp: string, newPassword: string) => Promise<void>;
  checkSession: () => Promise<void>;
}

export const useAuth = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      accessToken: null,

      checkSession: async () => {
        try {
          const supabase = getSupabaseClient();
          const { data: { session }, error } = await supabase.auth.getSession();
          
          if (session && !error) {
            const user = {
              id: session.user.id,
              email: session.user.email || '',
              name: session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'User',
            };
            
            localStorage.setItem('supabase_token', session.access_token);
            
            set({
              user,
              isAuthenticated: true,
              accessToken: session.access_token,
            });
          } else {
            set({ user: null, isAuthenticated: false, accessToken: null });
            localStorage.removeItem('supabase_token');
          }
        } catch (error) {
          console.log('Session check error:', error);
          set({ user: null, isAuthenticated: false, accessToken: null });
          localStorage.removeItem('supabase_token');
        }
      },

      login: async (email: string, password: string) => {
        try {
          const supabase = getSupabaseClient();
          const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
          });

          if (error) {
            throw new Error(error.message);
          }

          if (!data.session) {
            throw new Error('No session returned');
          }

          const user = {
            id: data.user.id,
            email: data.user.email || '',
            name: data.user.user_metadata?.name || data.user.email?.split('@')[0] || 'User',
          };

          localStorage.setItem('supabase_token', data.session.access_token);

          set({
            user,
            isAuthenticated: true,
            accessToken: data.session.access_token,
          });
        } catch (error: any) {
          console.log('Login error:', error);
          throw new Error(error.message || 'Login failed');
        }
      },

      signup: async (email: string, password: string, name: string) => {
        try {
          const response = await apiCall('/auth/signup', {
            method: 'POST',
            body: JSON.stringify({ email, password, name }),
          });

          if (response.error) {
            throw new Error(response.error);
          }

          // After signup, log the user in
          await get().login(email, password);
        } catch (error: any) {
          console.log('Signup error:', error);
          throw new Error(error.message || 'Signup failed');
        }
      },

      logout: async () => {
        try {
          const supabase = getSupabaseClient();
          await supabase.auth.signOut();
          localStorage.removeItem('supabase_token');
          set({ user: null, isAuthenticated: false, accessToken: null });
        } catch (error) {
          console.log('Logout error:', error);
          // Clear state anyway
          localStorage.removeItem('supabase_token');
          set({ user: null, isAuthenticated: false, accessToken: null });
        }
      },

      resetPassword: async (email: string, otp: string, newPassword: string) => {
        // Mock implementation - OTP-based password reset would need email service configuration
        await new Promise(resolve => setTimeout(resolve, 500));
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        accessToken: state.accessToken,
      }),
    }
  )
);