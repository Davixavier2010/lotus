'use client';

import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { X, LogOut, CheckCircle2, AlertCircle, Sparkles, Lock, ArrowRight } from 'lucide-react';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';

interface ReaderAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  userEmail: string | null;
  onAuthChange: (email: string | null) => void;
  initialReason?: string | null;
}

export function ReaderAuthModal({
  isOpen,
  onClose,
  userEmail,
  onAuthChange,
  initialReason,
}: ReaderAuthModalProps) {
  const shouldReduceMotion = useReducedMotion();
  const [mode, setMode] = useState<'signup' | 'signin'>('signup');
  const [identifier, setIdentifier] = useState(''); // e-mail ou WhatsApp
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const configured = isSupabaseConfigured();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleanId = identifier.trim();
    if (!cleanId || !password) return;

    setStatus('loading');
    setMessage('');

    // Prepara e-mail sintético se for número de WhatsApp para integração com Supabase Auth
    const isEmail = cleanId.includes('@');
    const authEmail = isEmail
      ? cleanId
      : `${cleanId.replace(/\D/g, '')}@whatsapp.lotus.app`;

    // Também registra na lista de waitlist/leads
    try {
      fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contactType: isEmail ? 'email' : 'whatsapp',
          contactValue: cleanId,
          readerName: isEmail ? cleanId.split('@')[0] : 'Leitor Lótus',
        }),
      }).catch(() => {});
    } catch {
      // ignore
    }

    if (!configured) {
      // Modo local/preview: salva sessão no localStorage
      try {
        if (typeof window !== 'undefined') {
          window.localStorage.setItem('lotus_reader_lead', cleanId);
        }
      } catch {
        // ignore
      }
      onAuthChange(cleanId);
      setStatus('success');
      setMessage('Acesso liberado! Todos os recursos interativos de Lótus foram desbloqueados.');
      setTimeout(() => {
        onClose();
        setStatus('idle');
      }, 1200);
      return;
    }

    const supabase = createClient();
    if (!supabase) {
      onAuthChange(cleanId);
      setStatus('success');
      setTimeout(() => onClose(), 1000);
      return;
    }

    if (mode === 'signin') {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: authEmail,
        password,
      });
      if (error) {
        setStatus('error');
        setMessage('Cadastro não encontrado ou senha incorreta. Verifique os dados ou crie uma conta gratuita.');
        return;
      }
      onAuthChange(cleanId);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem('lotus_reader_lead', cleanId);
      }
      setStatus('success');
      setMessage('Sessão iniciada com sucesso. Recursos desbloqueados!');
      setTimeout(() => onClose(), 1000);
    } else {
      const { data, error } = await supabase.auth.signUp({
        email: authEmail,
        password,
      });
      if (error) {
        setStatus('error');
        setMessage(error.message || 'Não foi possível cadastrar. Verifique os dados informados.');
        return;
      }
      onAuthChange(cleanId);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem('lotus_reader_lead', cleanId);
      }
      setStatus('success');
      setMessage('Conta criada gratuitamente! Recursos de sublinhar e compartilhar liberados.');
      setTimeout(() => onClose(), 1200);
    }
  }

  async function handleSignOut() {
    const supabase = createClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem('lotus_reader_lead');
    }
    onAuthChange(null);
    setStatus('idle');
    setMessage('');
    onClose();
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-[#141416]/55 backdrop-blur-xs"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="reader-auth-title"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
          >
            <div className="pointer-events-auto w-full max-w-md rounded-2xl border border-[#141416]/20 bg-[#F4EEDE] p-6 shadow-2xl sm:p-7 dark:border-[#FAF6EB]/20 dark:bg-[#1E1E22]">
              {/* Topo do Modal com Badge "100% Gratuito" */}
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-[#C82E36]/30 bg-[#C82E36]/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#C82E36] dark:border-[#D94149]/30 dark:bg-[#D94149]/15 dark:text-[#FFAAB0]">
                    <Sparkles className="h-3 w-3" />
                    <span>Acesso 100% Grátis</span>
                  </div>

                  <h2
                    id="reader-auth-title"
                    className="mt-2 font-serif-editorial text-2xl font-medium text-[#000000] dark:text-[#FAF6EB]"
                  >
                    Cadastre-se para Melhor Aproveitamento
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#4A463F] dark:text-[#A8A092]">
                    {initialReason ||
                      'Desbloqueie o sublinhado de trechos favoritos, compartilhamento direto e sincronização do seu progresso.'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Fechar janela"
                  className="rounded-md p-1.5 text-[#4A463F] transition-colors hover:bg-[#141416]/8 hover:text-[#141416] dark:text-[#A8A092] dark:hover:bg-[#FAF6EB]/10 dark:hover:text-[#FAF6EB]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {userEmail ? (
                <div className="mt-6 space-y-4">
                  <div className="rounded-xl border border-[#141416]/15 bg-[#FAF6EB] p-4 dark:border-[#FAF6EB]/15 dark:bg-[#25252A]">
                    <p className="text-xs text-[#4A463F] dark:text-[#A8A092]">Conectado como</p>
                    <p className="mt-0.5 font-medium text-[#141416] dark:text-[#FAF6EB]">{userEmail}</p>
                    <p className="mt-1 text-xs text-[#C82E36] dark:text-[#FFAAB0]">✓ Todos os recursos interativos liberados</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-[#141416]/25 px-4 py-2.5 text-sm font-medium text-[#141416] transition-colors hover:border-[#C82E36] hover:text-[#C82E36] dark:border-[#FAF6EB]/25 dark:text-[#FAF6EB] dark:hover:border-[#D94149] dark:hover:text-[#D94149]"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Encerrar sessão</span>
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  <div className="flex gap-2 border-b border-[#141416]/12 pb-3 dark:border-[#FAF6EB]/12">
                    <button
                      type="button"
                      onClick={() => {
                        setMode('signup');
                        setStatus('idle');
                        setMessage('');
                      }}
                      className={`rounded-md px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors ${
                        mode === 'signup'
                          ? 'bg-[#C82E36] text-[#FAF6EB] dark:bg-[#D94149]'
                          : 'text-[#4A463F] hover:text-[#141416] dark:text-[#A8A092] dark:hover:text-[#FAF6EB]'
                      }`}
                    >
                      Cadastrar Grátis
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMode('signin');
                        setStatus('idle');
                        setMessage('');
                      }}
                      className={`rounded-md px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors ${
                        mode === 'signin'
                          ? 'bg-[#141416] text-[#FAF6EB] dark:bg-[#FAF6EB] dark:text-[#141416]'
                          : 'text-[#4A463F] hover:text-[#141416] dark:text-[#A8A092] dark:hover:text-[#FAF6EB]'
                      }`}
                    >
                      Já Tenho Conta
                    </button>
                  </div>

                  <div>
                    <label
                      htmlFor="auth-identifier"
                      className="mb-1 block text-xs font-medium text-[#141416] dark:text-[#FAF6EB]"
                    >
                      E-mail ou WhatsApp
                    </label>
                    <input
                      id="auth-identifier"
                      type="text"
                      required
                      placeholder="ex: seu@email.com ou (11) 99999-9999"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      className="w-full rounded-md border border-[#141416]/25 bg-[#FAF6EB] px-3.5 py-2.5 text-sm text-[#141416] focus:border-[#C82E36] focus:outline-none dark:border-[#FAF6EB]/20 dark:bg-[#25252A] dark:text-[#FAF6EB] dark:focus:border-[#D94149]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="auth-password"
                      className="mb-1 block text-xs font-medium text-[#141416] dark:text-[#FAF6EB]"
                    >
                      Senha de acesso
                    </label>
                    <input
                      id="auth-password"
                      type="password"
                      required
                      minLength={6}
                      placeholder="Crie uma senha de ao menos 6 dígitos"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-md border border-[#141416]/25 bg-[#FAF6EB] px-3.5 py-2.5 text-sm text-[#141416] focus:border-[#C82E36] focus:outline-none dark:border-[#FAF6EB]/20 dark:bg-[#25252A] dark:text-[#FAF6EB] dark:focus:border-[#D94149]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={status === 'loading'}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#C82E36] px-4 py-3 text-sm font-medium text-[#FAF6EB] shadow-md transition-all hover:bg-[#A82229] disabled:opacity-60 dark:bg-[#D94149] dark:hover:bg-[#C82E36]"
                  >
                    {status === 'loading' ? (
                      'Liberando acesso...'
                    ) : mode === 'signup' ? (
                      <>
                        <span>Criar Conta e Desbloquear Recursos</span>
                        <ArrowRight className="h-4 w-4" />
                      </>
                    ) : (
                      <>
                        <span>Entrar na Minha Conta</span>
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>

                  <div className="flex items-center justify-center gap-2 text-[11px] text-[#4A463F] dark:text-[#A8A092]">
                    <Lock className="h-3 w-3" />
                    <span>Seus dados ficam seguros. Acesso 100% gratuito.</span>
                  </div>

                  {status !== 'idle' && message && (
                    <div
                      role={status === 'error' ? 'alert' : 'status'}
                      className={`flex items-start gap-2 rounded-md border px-3 py-2.5 text-xs ${
                        status === 'error'
                          ? 'border-[#C82E36]/40 bg-[#C82E36]/10 text-[#A82229] dark:text-[#FFAAB0]'
                          : 'border-[#141416]/20 bg-[#FAF6EB] text-[#141416] dark:bg-[#25252A] dark:text-[#FAF6EB]'
                      }`}
                    >
                      {status === 'error' ? (
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#C82E36] dark:text-[#D94149]" />
                      ) : (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#141416] dark:text-[#FAF6EB]" />
                      )}
                      <span>{message}</span>
                    </div>
                  )}
                </form>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
