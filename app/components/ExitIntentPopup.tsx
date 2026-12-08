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
            className="relative grid w-full max-w-[760px] overflow-hidden rounded-2xl bg-background outline-none shadow-[0_40px_100px_-30px_rgba(15,23,42,0.6)] md:grid-cols-2"
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Fechar"
              className="absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white text-foreground shadow-[0_4px_14px_rgba(15,23,42,0.18)] transition-colors hover:bg-section"
            >
              <X size={17} />
            </button>

            {/* Painel da marca: ícone da Lagos atrás e o Alexandre do peito pra cima */}
            <div className="relative h-72 overflow-hidden bg-[radial-gradient(90%_80%_at_68%_42%,#3B78F2_0%,#155EEF_42%,#0A2F8F_100%)] md:h-auto md:min-h-[400px]">
              {/* moldura fina no canto */}
              <div className="pointer-events-none absolute left-3 top-3 h-[46%] w-[60%] rounded-[1.75rem] border border-white/20" />
              {/* ícone grande da Lagos, cortado pela borda esquerda */}
              <div className="pointer-events-none absolute -left-10 top-8 flex h-44 w-44 items-center justify-center rounded-[2.4rem] border-[5px] border-white/90 bg-white/[0.07] shadow-[0_0_44px_rgba(255,255,255,0.35),inset_0_0_30px_rgba(255,255,255,0.22)] md:-left-12 md:top-10 md:h-60 md:w-60 md:rounded-[3rem] md:border-[6px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/logo-lagos-light.png"
                  alt=""
                  className="h-32 w-32 object-contain [filter:brightness(0)_invert(1)] md:h-44 md:w-44"
                />
              </div>
              <Image
                src="/popup-alexandre.png"
                alt="Alexandre, da Lagos Assessoria"
                width={660}
                height={424}
                sizes="(min-width: 768px) 560px, 420px"
                className="absolute bottom-0 left-[60%] h-[88%] w-auto max-w-none -translate-x-1/2 md:left-[66%] md:h-[84%]"
              />
              <div className="absolute bottom-4 right-3 rounded-xl border border-white/35 bg-[#0B2A7A]/45 px-3.5 py-2 text-white shadow-[0_10px_30px_-10px_rgba(0,0,0,0.5)] backdrop-blur-md md:bottom-[13%] md:right-4">
                <p className="font-heading text-[1.05rem] font-bold leading-tight">Alexandre</p>
                <p className="text-xs text-white/80">Lagos Assessoria</p>
              </div>
            </div>

            <div className="flex flex-col justify-center p-7 md:p-9">
              <p className="inline-flex items-center gap-1.5 text-[0.7rem] font-bold uppercase tracking-[0.12em] text-[#DC2626]">
                <Gift size={13} />
                {PROMO_NATAL.ativa ? `${PROMO_NATAL.selo} · Brinde exclusivo` : "Brinde exclusivo"}
              </p>
              <h2
                id="popup-saida-titulo"
                className="mt-3 font-sans text-[1.6rem] font-medium leading-[1.2] tracking-[-0.01em] text-foreground md:text-[1.75rem]"
              >
                Faça um diagnóstico gratuito e ganhe a estruturação comercial do seu negócio
              </h2>
              <p className="mt-4 text-[0.95rem] leading-relaxed text-muted">
                Um diagnóstico rápido, sem custo e sem compromisso. De brinde, estruturamos o seu comercial para você
                vender mais em 2027.
              </p>
              <a
                href="#formulario"
                onClick={goToForm}
                className="mt-7 inline-flex items-center justify-between gap-5 self-start rounded-full bg-[#15803d] py-1.5 pl-6 pr-1.5 text-[0.95rem] font-semibold text-white transition-colors hover:bg-[#166534]"
              >
                Quero meu diagnóstico
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#15803d]">
                  <ArrowUpRight size={19} />
                </span>
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
