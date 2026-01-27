import { createClient } from '@supabase/supabase-js';
import { ENV } from './_core/env';

// Create Supabase client
export const supabase = createClient(ENV.supabaseUrl, ENV.supabaseKey);

// Test connection
supabase
  .from('units')
  .select('count')
  .then(({ error }) => {
    if (error) {
      console.error('[Supabase] Connection test failed:', error.message);
    } else {
      console.log('[Supabase] Connected successfully to gs-field-ops database');
    }
  });
