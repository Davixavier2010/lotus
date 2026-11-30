'use client';

import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  X,
  BookOpen,
  Headphones,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  MessageCircle,
  KeyRound,
} from 'lucide-react';
import { HankoMark } from './HankoMark';
import { grantFullAccess } from '@/lib/access';

interface PurchaseOfferModalProps {
  isOpen: boolean;
  onClose: () => void;
  chapterTitle?: string;
  chapterNumber?: number;
  reason?: 'chapter_locked' | 'chapter_completed' | 'general';
  onAccessGranted?: () => void;
}

export function PurchaseOfferModal({
  isOpen,
  onClose,
  chapterTitle,
  chapterNumber,
  reason = 'chapter_completed',
  onAccessGranted,
}: PurchaseOfferModalProps) {
  const shouldReduceMotion = useReducedMotion();
  const [showUnlockInput, setShowUnlockInput] = useState(false);
  const [unlockCode, setUnlockCode] = useState('');
  const [unlockError, setUnlockError] = useState(false);

  const whatsappNumber = '5512974070207';
  const customMessage = encodeURIComponent(
    reason === 'chapter_locked'
      ? `Olá, Davi! Estou no site do Lótus e quero desbloquear o Capítulo ${
          chapterNumber || ''
        } (${chapterTitle || ''}) e toda a Edição Completa com Ebook e Audiobook por R$ 19,70 via PIX!`
      : `Olá, Davi! Acabei de ler o Capítulo ${
          chapterNumber || ''
        } (${chapterTitle || 'Lótus'}) no site e quero adquirir o Ebook completo e o Audiobook com todas as reflexões e artes em alta resolução por R$ 19,70 via PIX!`
  );
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${customMessage}`;

  function handleUnlockSubmit(e: React.FormEvent) {
    e.preventDefault();
    const clean = unlockCode.trim().toLowerCase();
    // Códigos válidos para o autor liberar ou para quem comprou
    if (clean === 'lotus' || clean === 'lotus2026' || clean === 'membro' || clean === 'leitor') {
      grantFullAccess();
      if (onAccessGranted) onAccessGranted();
      onClose();
      window.location.reload();
    } else {
      setUnlockError(true);
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop com blur suave */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-[#141416]/70 backdrop-blur-xs"
          />

          {/* Modal Centralizado */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="offer-modal-title"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: 14, scale: 0.97 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
          >
            <div className="pointer-events-auto relative w-full max-w-lg overflow-hidden rounded-2xl border border-[#141416]/15 bg-[#F4EEDE] p-6 shadow-2xl sm:p-8 dark:border-[#FAF6EB]/15 dark:bg-[#1E1E22]">
              {/* Botão Fechar Minimalista */}
              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar janela"
                className="absolute right-4 top-4 rounded-md p-1.5 text-[#4A463F] transition-colors hover:bg-[#141416]/8 hover:text-[#141416] dark:text-[#A8A092] dark:hover:bg-[#FAF6EB]/10 dark:hover:text-[#FAF6EB]"
              >
                <X className="h-4 w-4" />
              </button>

              {/* Selo Hanko e Tag do Capítulo */}
              <div className="flex items-center gap-2.5">
                <HankoMark size="sm" label="蓮" />
                <span className="font-jp-seal text-xs tracking-wider text-[#C82E36] dark:text-[#FFAAB0]">
                  {reason === 'chapter_locked'
                    ? `Capítulo ${chapterNumber || ''} Exclusivo da Edição Integral`
                    : '終わり · Edição Integral do Autor'}
                </span>
              </div>

              {/* Título & Proposta */}
              <div className="mt-3.5">
                <h3
                  id="offer-modal-title"
                  className="font-serif-editorial text-2xl font-medium tracking-tight text-[#000000] sm:text-3xl dark:text-[#FAF6EB]"
                >
                  {reason === 'chapter_locked'
                    ? 'Desbloqueie Todos os Capítulos de Lótus'
                    : 'Tenha a Coleção Completa de Lótus'}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#4A463F] sm:text-sm dark:text-[#C5BFB5]">
                  O Capítulo 1 é livre para leitura e reflexão. Para continuar a jornada com os Capítulos 2, 3, 4 e todos os próximos contos, adquira o acesso completo com <strong>Ebook</strong>, <strong>Audiobook integral</strong> e recursos interativos liberados.
                </p>
              </div>

              {/* Lista dos Recursos Inclusos */}
              <div className="mt-5 space-y-2.5 rounded-xl border border-[#141416]/12 bg-[#FAF6EB] p-4 text-xs dark:border-[#FAF6EB]/12 dark:bg-[#25252A]">
                <div className="flex items-center gap-2.5 text-[#141416] dark:text-[#FAF6EB]">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C82E36] dark:text-[#FFAAB0]" />
                  <span><strong>Desbloqueio de Todos os Capítulos</strong> no site (2, 3, 4 e futuros)</span>
                </div>
                <div className="flex items-center gap-2.5 text-[#141416] dark:text-[#FAF6EB]">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C82E36] dark:text-[#FFAAB0]" />
                  <span><strong>Ebook Digital Completo</strong> (Kindle, tablet e celular)</span>
                </div>
                <div className="flex items-center gap-2.5 text-[#141416] dark:text-[#FAF6EB]">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C82E36] dark:text-[#FFAAB0]" />
                  <span><strong>Audiobook Integral</strong> (vozes masculina e feminina com reflexões)</span>
                </div>
                <div className="flex items-center gap-2.5 text-[#141416] dark:text-[#FAF6EB]">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C82E36] dark:text-[#FFAAB0]" />
                  <span><strong>Todos os recursos do site liberados</strong> (sublinhar trechos, anotações e compartilhamento)</span>
                </div>
              </div>

              {/* Bloco de Preço & Botão Editorial */}
              <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-t border-[#141416]/10 pt-4 dark:border-[#FAF6EB]/10">
                <div>
                  <span className="block text-[11px] font-medium text-[#4A463F] dark:text-[#A8A092]">
                    Pagamento único via PIX
                  </span>
                  <div className="flex items-baseline gap-2">
                    <span className="font-serif-editorial text-3xl font-bold text-[#C82E36] dark:text-[#FFAAB0]">
                      R$ 19,70
                    </span>
                    <span className="text-xs text-[#4A463F] line-through dark:text-[#A8A092]">
                      R$ 47,00
                    </span>
                  </div>
                </div>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2.5 rounded-lg bg-[#C82E36] px-5 py-3.5 text-xs font-semibold tracking-wide text-[#FAF6EB] shadow-md transition-all hover:bg-[#A82229] hover:shadow-lg hover:scale-101 active:scale-98 dark:bg-[#D94149] dark:hover:bg-[#C82E36]"
                >
                  <MessageCircle className="h-4 w-4 text-[#FAF6EB]" />
                  <span>Garantir via WhatsApp</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>

              {/* Informação e Opção "Já comprei / Inserir chave de acesso" */}
              <div className="mt-4 flex flex-col items-center gap-1.5 text-center text-[10px] text-[#4A463F] dark:text-[#A8A092]">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#C82E36] dark:text-[#FFAAB0]" />
                  <span>Atendimento direto com o autor Davi Xavier · Liberação imediata no seu WhatsApp</span>
                </div>

                <button
                  type="button"
                  onClick={() => setShowUnlockInput(!showUnlockInput)}
                  className="mt-1 text-[11px] font-medium text-[#C82E36] hover:underline dark:text-[#FFAAB0]"
                >
                  {showUnlockInput ? 'Ocultar validação' : 'Já comprei pelo WhatsApp / Tenho código de acesso'}
                </button>
              </div>

              {/* Campo para o leitor digitar a chave enviada no WhatsApp */}
              {showUnlockInput && (
                <form onSubmit={handleUnlockSubmit} className="mt-3 flex items-center gap-2 border-t border-[#141416]/10 pt-3">
                  <input
                    type="text"
                    placeholder="Digite a palavra de acesso (ex: lotus)"
                    value={unlockCode}
                    onChange={(e) => {
                      setUnlockCode(e.target.value);
                      setUnlockError(false);
                    }}
                    className="flex-1 rounded-md border border-[#141416]/20 bg-[#FAF6EB] px-3 py-1.5 text-xs text-[#141416] focus:border-[#C82E36] focus:outline-none dark:border-[#FAF6EB]/20 dark:bg-[#25252A] dark:text-[#FAF6EB]"
                  />
                  <button
                    type="submit"
                    className="rounded-md bg-[#141416] px-3 py-1.5 text-xs font-medium text-[#FAF6EB] hover:bg-[#C82E36] dark:bg-[#FAF6EB] dark:text-[#141416]"
                  >
                    Ativar
                  </button>
                </form>
              )}
              {unlockError && (
                <p className="mt-1 text-center text-[10px] text-[#C82E36]">
                  Código inválido. Fale conosco no WhatsApp para receber sua liberação.
                </p>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
