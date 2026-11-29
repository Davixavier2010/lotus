'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Cookie, ShieldCheck, Trash2, Check, Settings, X } from 'lucide-react';

export function CookieConsentBanner() {
  const shouldReduceMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [consentStatus, setConsentStatus] = useState<string | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [clearedMessage, setClearedMessage] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const saved = window.localStorage.getItem('lotus_cookie_consent');
      setConsentStatus(saved);
    } catch {
      // ignore
    }
  }, []);

  if (!mounted) return null;

  function handleAcceptAll() {
    try {
      window.localStorage.setItem('lotus_cookie_consent', 'accepted_all');
      // Define cookie para conformidade de sessões
      document.cookie = 'lotus_consent=all; path=/; max-age=31536000; SameSite=Lax';
    } catch {
      // ignore
    }
    setConsentStatus('accepted_all');
    setDetailsOpen(false);
  }

  function handleAcceptEssential() {
    try {
      window.localStorage.setItem('lotus_cookie_consent', 'essential_only');
      document.cookie = 'lotus_consent=essential; path=/; max-age=31536000; SameSite=Lax';
    } catch {
      // ignore
    }
    setConsentStatus('essential_only');
    setDetailsOpen(false);
  }

  function handleClearAllCookiesAndData() {
    try {
      // 1. Limpa cookies acessíveis via JavaScript
      const cookies = document.cookie.split(';');
      for (let i = 0; i < cookies.length; i++) {
        const cookie = cookies[i];
        const eqPos = cookie.indexOf('=');
        const name = eqPos > -1 ? cookie.substr(0, eqPos).trim() : cookie.trim();
        document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
      }

      // 2. Limpa localStorage de preferências, mantendo aviso limpo
      const keysToKeep = [''];
      Object.keys(localStorage).forEach((key) => {
        if (!keysToKeep.includes(key)) {
          localStorage.removeItem(key);
        }
      });
      sessionStorage.clear();
    } catch {
      // ignore
    }

    setClearedMessage(true);
    setConsentStatus(null);
    setTimeout(() => {
      setClearedMessage(false);
      window.location.reload();
    }, 1200);
  }

  return (
    <>
      {/* Botão flutuante sutil no canto para gerenciar/limpar a qualquer momento quando já aceito */}
      {consentStatus && !detailsOpen && (
        <button
          type="button"
          onClick={() => setDetailsOpen(true)}
          className="fixed bottom-4 left-4 z-40 inline-flex items-center gap-1.5 rounded-full border border-[#141416]/15 bg-[#FAF6EB]/90 px-3 py-1.5 text-[11px] font-medium text-[#4A463F] shadow-sm backdrop-blur transition-all hover:border-[#C82E36] hover:text-[#C82E36] dark:border-[#FAF6EB]/15 dark:bg-[#1E1E22]/90 dark:text-[#A8A092] dark:hover:text-[#FFAAB0]"
          title="Preferências de Cookies e Privacidade"
          aria-label="Abrir preferências de cookies"
        >
          <Cookie className="h-3.5 w-3.5 text-[#C82E36] dark:text-[#FFAAB0]" />
          <span className="hidden sm:inline">Cookies & Privacidade</span>
        </button>
      )}

      {/* Banner / Modal de Cookies */}
      <AnimatePresence>
        {(!consentStatus || detailsOpen) && (
          <div className="fixed inset-x-0 bottom-0 z-50 p-3 sm:p-5 pointer-events-none">
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: 24, scale: 0.98 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-auto mx-auto max-w-3xl rounded-2xl border border-[#141416]/20 bg-[#F4EEDE] p-5 shadow-2xl sm:p-6 dark:border-[#FAF6EB]/20 dark:bg-[#1E1E22]"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-start gap-3.5">
                  <div className="rounded-xl border border-[#C82E36]/30 bg-[#C82E36]/10 p-2.5 text-[#C82E36] dark:border-[#D94149]/30 dark:bg-[#D94149]/20 dark:text-[#FFAAB0]">
                    <Cookie className="h-5 w-5" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-serif-editorial text-lg font-medium text-[#141416] dark:text-[#FAF6EB]">
                        Privacidade e Gestão de Cookies
                      </h3>
                      <span className="rounded bg-[#C82E36]/10 px-2 py-0.5 text-[10px] font-semibold text-[#C82E36] dark:bg-[#D94149]/20 dark:text-[#FFAAB0]">
                        LGPD / GDPR
                      </span>
                    </div>
                    <p className="max-w-xl text-xs leading-relaxed text-[#4A463F] dark:text-[#A8A092]">
                      Utilizamos cookies e armazenamento local para lembrar seu progresso de leitura, trechos guardados, tamanho de fonte e autenticação segura. Você tem controle total para aceitar todos, restringir aos essenciais ou limpar todos os dados salvos no seu dispositivo.
                    </p>
                  </div>
                </div>

                {detailsOpen && (
                  <button
                    type="button"
                    onClick={() => setDetailsOpen(false)}
                    className="self-start rounded-md p-1.5 text-[#4A463F] hover:bg-[#141416]/10 hover:text-[#141416] dark:text-[#A8A092] dark:hover:bg-[#FAF6EB]/10 dark:hover:text-[#FAF6EB]"
                    aria-label="Fechar painel de cookies"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Botões de Ação */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#141416]/10 pt-4 dark:border-[#FAF6EB]/10">
                <button
                  type="button"
                  onClick={handleClearAllCookiesAndData}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#141416]/20 bg-[#FAF6EB] px-3.5 py-2 text-xs font-medium text-[#C82E36] transition-colors hover:border-[#C82E36] hover:bg-[#C82E36]/10 dark:border-[#FAF6EB]/20 dark:bg-[#25252A] dark:text-[#FFAAB0] dark:hover:border-[#D94149]"
                  title="Remove todos os cookies, sessões e dados locais deste site"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Limpar Cookies & Dados</span>
                </button>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleAcceptEssential}
                    className="rounded-md border border-[#141416]/25 bg-transparent px-3.5 py-2 text-xs font-medium text-[#141416] transition-colors hover:border-[#141416] dark:border-[#FAF6EB]/25 dark:text-[#FAF6EB] dark:hover:border-[#FAF6EB]"
                  >
                    Apenas Essenciais
                  </button>
                  <button
                    type="button"
                    onClick={handleAcceptAll}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#C82E36] px-4 py-2 text-xs font-medium text-[#FAF6EB] shadow-sm transition-all hover:bg-[#A82229] dark:bg-[#D94149] dark:hover:bg-[#C82E36]"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Aceitar Todos os Cookies</span>
                  </button>
                </div>
              </div>

              {clearedMessage && (
                <div className="mt-3 rounded-md bg-emerald-500/10 p-2 text-center text-xs font-medium text-emerald-700 dark:text-emerald-300">
                  ✓ Cookies e dados locais limpos com sucesso. Recarregando...
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
