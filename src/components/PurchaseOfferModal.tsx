'use client';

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
} from 'lucide-react';
import { HankoMark } from './HankoMark';

interface PurchaseOfferModalProps {
  isOpen: boolean;
  onClose: () => void;
  chapterTitle?: string;
  chapterNumber?: number;
}

export function PurchaseOfferModal({
  isOpen,
  onClose,
  chapterTitle,
  chapterNumber,
}: PurchaseOfferModalProps) {
  const shouldReduceMotion = useReducedMotion();

  const whatsappNumber = '5512974070207';
  const customMessage = encodeURIComponent(
    `Olá, Davi! Acabei de concluir a leitura do Capítulo ${
      chapterNumber || ''
    } (${chapterTitle || 'Lótus'}) no site e quero adquirir o Ebook completo e o Audiobook com todas as reflexões e artes em alta resolução por R$ 19,70 via PIX!`
  );
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${customMessage}`;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Fundo escurecido suave */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-[#141416]/65 backdrop-blur-xs"
          />

          {/* Modal Central */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="offer-modal-title"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
          >
            <div className="pointer-events-auto relative w-full max-w-lg overflow-hidden rounded-2xl border border-[#141416]/20 bg-[#F4EEDE] p-6 shadow-2xl sm:p-8 dark:border-[#FAF6EB]/20 dark:bg-[#1E1E22]">
              {/* Botão de Fechar */}
              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar janela"
                className="absolute right-4 top-4 rounded-md p-1.5 text-[#4A463F] transition-colors hover:bg-[#141416]/8 hover:text-[#141416] dark:text-[#A8A092] dark:hover:bg-[#FAF6EB]/10 dark:hover:text-[#FAF6EB]"
              >
                <X className="h-5 w-5" />
              </button>

              {/* Tag comemorativa de fim de leitura */}
              <div className="flex items-center gap-2">
                <span className="rounded-full border border-[#C82E36]/30 bg-[#C82E36]/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#C82E36] dark:border-[#D94149]/30 dark:bg-[#D94149]/15 dark:text-[#FFAAB0]">
                  Capítulo Concluído 終わり
                </span>
                <span className="text-xs font-medium text-[#4A463F] dark:text-[#A8A092]">
                  · Oferta Especial do Autor
                </span>
              </div>

              {/* Título & Proposta */}
              <div className="mt-3">
                <h3
                  id="offer-modal-title"
                  className="font-serif-editorial text-2xl font-medium tracking-tight text-[#000000] sm:text-3xl dark:text-[#FAF6EB]"
                >
                  Tenha a Edição Completa de Lótus
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#4A463F] sm:text-sm dark:text-[#C5BFB5]">
                  Leve para sua biblioteca digital o <strong>Ebook integral</strong> com todas as obras e histórias, a versão em <strong>Audiobook completo</strong> (vozes masculina e feminina), ilustrações originais em alta resolução e acesso antecipado a todos os próximos capítulos.
                </p>
              </div>

              {/* O que está incluso no pacote */}
              <div className="mt-5 space-y-2.5 rounded-xl border border-[#141416]/12 bg-[#FAF6EB] p-4 text-xs dark:border-[#FAF6EB]/12 dark:bg-[#25252A]">
                <div className="flex items-center gap-2.5 text-[#141416] dark:text-[#FAF6EB]">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C82E36] dark:text-[#FFAAB0]" />
                  <span><strong>Ebook Digital Completo</strong> (PDF / ePub otimizado para Kindle e celular)</span>
                </div>
                <div className="flex items-center gap-2.5 text-[#141416] dark:text-[#FAF6EB]">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C82E36] dark:text-[#FFAAB0]" />
                  <span><strong>Audiobook Integral</strong> (narrações completas do conto e reflexão)</span>
                </div>
                <div className="flex items-center gap-2.5 text-[#141416] dark:text-[#FAF6EB]">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C82E36] dark:text-[#FFAAB0]" />
                  <span><strong>Galeria de Artes e Ilustrações</strong> exclusivas em altíssima definição</span>
                </div>
                <div className="flex items-center gap-2.5 text-[#141416] dark:text-[#FAF6EB]">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C82E36] dark:text-[#FFAAB0]" />
                  <span>Acesso a todas as atualizações e contos adicionados ao livro</span>
                </div>
              </div>

              {/* Bloco de Preço e Botão de WhatsApp */}
              <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-t border-[#141416]/10 pt-4 dark:border-[#FAF6EB]/10">
                <div>
                  <span className="text-[11px] text-[#4A463F] dark:text-[#A8A092]">Pagamento único via PIX</span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-serif-editorial text-3xl font-bold text-[#C82E36] dark:text-[#FFAAB0]">
                      R$ 19,70
                    </span>
                    <span className="text-[11px] text-[#4A463F] line-through dark:text-[#A8A092]">
                      R$ 47,00
                    </span>
                  </div>
                </div>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3.5 text-sm font-semibold text-white shadow-lg transition-all hover:bg-[#20BA59] hover:shadow-xl hover:scale-102"
                >
                  <MessageCircle className="h-4 w-4 fill-white" />
                  <span>Garantir via WhatsApp</span>
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>

              <div className="mt-3 flex items-center justify-center gap-2 text-[10px] text-[#4A463F] dark:text-[#A8A092]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#C82E36] dark:text-[#FFAAB0]" />
                <span>Atendimento direto com o autor Davi Xavier · Entrega imediata no seu WhatsApp</span>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
