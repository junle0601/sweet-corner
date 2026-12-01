// createClient() will creates a JS obj that knows how to communicate with Supabase project.
import { createClient } from '@supabase/supabase-js';

// Vite provides env var through import.meta.env
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;

if (!supabaseUrl || !supabasePublishableKey) {
    // Fails loudly in dev rather than silently making requests to "undefined".
    throw new Error(
        'Missing Supabase env var!'
    );
}

export const supabase = createClient(supabaseUrl, supabasePublishableKey);