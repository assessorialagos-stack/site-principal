"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Gift, X } from "lucide-react";
import { smoothScrollTo } from "@/app/lib/scroll";
import { PROMO_NATAL } from "@/app/lib/promo";

// Chaves de sessionStorage: o pop-up aparece no máximo uma vez por visita e
// nunca para quem já enviou o formulário (o LeadForm grava a segunda chave).
const SEEN_KEY = "lagos-popup-saida";
export const LEAD_SENT_KEY = "lagos-lead-enviado";

// Só passa a valer depois de alguns segundos no site, para não pular na cara
// de quem acabou de chegar.
const ARM_DELAY_MS = 5000;

function readFlag(key: string) {
  try {
    return sessionStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

function setFlag(key: string) {
  try {
    sessionStorage.setItem(key, "1");
  } catch {}
}

/**
 * Pop-up de saída: abre quando o mouse sai pelo topo da janela (indo fechar a
 * aba ou trocar de site) ou quando a pessoa sai da aba e volta. Leva para o
 * diagnóstico gratuito, com a estruturação comercial de brinde.
 */
export function ExitIntentPopup() {
  const [open, setOpen] = useState(false);
  const armed = useRef(false);
  const dialogRef = useRef<HTMLDivElement>(null);

  const show = useCallback(() => {
    if (!armed.current || readFlag(SEEN_KEY) || readFlag(LEAD_SENT_KEY)) return;
    setFlag(SEEN_KEY);
    setOpen(true);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => (armed.current = true), ARM_DELAY_MS);

    // Desktop: o cursor saiu pelo topo da página (rumo às abas/barra de endereço).
    const onMouseOut = (e: MouseEvent) => {
      if (!e.relatedTarget && e.clientY <= 0) show();
    };
    // Saiu da aba (ou do app, no celular) e voltou.
    let left = false;
    const onVisibility = () => {
      if (document.visibilityState === "hidden") left = armed.current;
      else if (left) show();
    };

    document.addEventListener("mouseout", onMouseOut);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("mouseout", onMouseOut);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [show]);

  useEffect(() => {
    if (!open) return;
    dialogRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const goToForm = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    setOpen(false);
    smoothScrollTo("#formulario");
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#0F0F12]/60 p-4"
          onClick={() => setOpen(false)}
        >
          <motion.div
            ref={dialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="popup-saida-titulo"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className="relative grid w-full max-w-3xl overflow-hidden rounded-3xl outline-none bg-background shadow-[0_40px_100px_-30px_rgba(15,23,42,0.6)] md:grid-cols-[0.95fr_1.05fr]"
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Fechar"
              className="absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-foreground shadow-sm transition-colors hover:bg-white md:border md:border-border"
            >
              <X size={18} />
            </button>

            {/* Alexandre recortado na frente do logo da Lagos */}
            <div className="relative h-60 overflow-hidden bg-[radial-gradient(120%_90%_at_30%_20%,#3B78F2,#155EEF_45%,#0B2A7A)] md:h-auto md:min-h-[400px]">
              <div className="absolute -left-6 top-5 flex h-44 w-44 items-center justify-center rounded-[2.5rem] border-2 border-white/30 bg-white/[0.08] md:-left-8 md:top-8 md:h-64 md:w-64">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/logo-lagos-light.png"
                  alt=""
                  className="h-36 w-36 object-contain opacity-80 [filter:brightness(0)_invert(1)] md:h-56 md:w-56"
                />
              </div>
              <Image
                src="/popup-alexandre.png"
                alt="Alexandre, da Lagos Assessoria"
                width={630}
                height={640}
                sizes="(min-width: 768px) 360px, 280px"
                className="absolute -right-10 bottom-0 h-[94%] w-auto max-w-none object-contain object-bottom md:-right-16 md:h-[86%]"
              />
              <div className="absolute bottom-4 left-4 rounded-xl border border-white/25 bg-[#0B2A7A]/70 px-3.5 py-2 text-white md:bottom-6 md:left-5">
                <p className="font-heading text-base font-bold leading-tight">Alexandre</p>
                <p className="text-xs text-white/75">Lagos Assessoria</p>
              </div>
            </div>

            <div className="flex flex-col justify-center p-7 md:p-9">
              <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#B91C1C]">
                <Gift size={14} />
                {PROMO_NATAL.ativa ? `${PROMO_NATAL.selo} · Brinde exclusivo` : "Brinde exclusivo"}
              </p>
              <h2
                id="popup-saida-titulo"
                className="mt-3 font-heading text-[1.6rem] font-bold leading-tight tracking-tight text-foreground md:text-[1.9rem]"
              >
                Antes de sair: faça seu diagnóstico gratuito e ganhe a estruturação do seu comercial
              </h2>
              <p className="mt-4 leading-relaxed text-muted">
                Um diagnóstico rápido do seu negócio, sem custo e sem compromisso. De brinde, a gente estrutura o seu
                comercial para você vender mais em 2027.
              </p>
              <a
                href="#formulario"
                onClick={goToForm}
                className="mt-7 inline-flex items-center justify-between gap-4 self-start rounded-full bg-[#15803d] py-2 pl-6 pr-2 font-semibold text-white transition-colors hover:bg-[#166534]"
              >
                Quero meu diagnóstico
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#15803d]">
                  <ArrowUpRight size={20} />
                </span>
              </a>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="mt-4 self-start text-sm text-muted underline-offset-4 hover:underline"
              >
                Agora não
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
