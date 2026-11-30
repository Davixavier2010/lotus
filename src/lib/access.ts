// Helper para verificação de acesso ao conteúdo pago de Lótus
export function hasFullAccess(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const isPaid = window.localStorage.getItem('lotus_paid_access');
    return isPaid === 'true';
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
