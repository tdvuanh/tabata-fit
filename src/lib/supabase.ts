import { createClient } from '@supabase/supabase-js';
import { CRM_KEY, CRM_URL } from './crm';
import { SESSION_KEY } from './account';

// file này chỉ tải khi có người đăng nhập, xem client() trong account.ts
export const supabase = createClient(CRM_URL, CRM_KEY, { auth: { flowType: 'pkce', storageKey: SESSION_KEY } });
