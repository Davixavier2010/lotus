import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';

// Helper para verificação de acesso ao conteúdo pago de Lótus
export function hasFullAccess(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const isPaid = window.localStorage.getItem('lotus_paid_access');
    const isAdmin = window.localStorage.getItem('lotus_admin_session');
    return isPaid === 'true' || isAdmin === 'true';
  } catch {
    return false;
  }
}

export function grantFullAccess(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem('lotus_paid_access', 'true');
    // Registra leitor como membro integral
    const currentLead = window.localStorage.getItem('lotus_reader_lead');
    if (!currentLead) {
      window.localStorage.setItem('lotus_reader_lead', 'Membro Lótus Completo');
    }
  } catch {
    // ignore
  }
}

export function grantAdminFullAccess(adminEmail: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem('lotus_admin_session', 'true');
    window.localStorage.setItem('lotus_paid_access', 'true');
    window.localStorage.setItem('lotus_reader_lead', adminEmail);
  } catch {
    // ignore
  }
}

export function revokeAdminFullAccess(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem('lotus_admin_session');
  } catch {
    // ignore
  }
}

// Verifica se o usuário atual autenticado no Supabase é admin e libera se for
export async function checkAndSyncAdminAccess(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  try {
    if (!isSupabaseConfigured()) return hasFullAccess();
    const supabase = createClient();
    if (!supabase) return hasFullAccess();

    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const isAdmin = user.app_metadata?.role === 'admin';
      if (isAdmin && user.email) {
        grantAdminFullAccess(user.email);
        return true;
      }
    }
    return hasFullAccess();
  } catch {
    return hasFullAccess();
  }
}
