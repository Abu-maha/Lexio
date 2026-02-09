import { createClient, SupabaseClient } from '@supabase/supabase-js';
import config from './index';
import logger from '../utils/logger';

let supabase: SupabaseClient;

export const initSupabase = (): SupabaseClient => {
  try {
    supabase = createClient(config.supabase.url, config.supabase.anonKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: false,
      },
    });

    logger.info('Supabase client initialized successfully');

    return supabase;
  } catch (error) {
    logger.error('Failed to initialize Supabase:', error);
    throw error;
  }
};

export const getSupabase = (): SupabaseClient => {
  if (!supabase) {
    return initSupabase();
  }
  return supabase;
};

export const getAdminSupabase = (): SupabaseClient => {
  return createClient(config.supabase.url, config.supabase.serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
};

export default { initSupabase, getSupabase, getAdminSupabase };
