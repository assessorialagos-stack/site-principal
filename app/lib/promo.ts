// ── Tema de Natal ────────────────────────────────────────────────────────────
// FONTE ÚNICA do clima natalino do site. Os textos da promoção ficam AQUI.
// Depois das festas, troque `ativa` para false: o selo do hero, a neve, a
// etiqueta da foto e os selos das faixas de chamada somem juntos, e o site
// volta ao normal sem mexer em mais nada.
export const PROMO_NATAL = {
  ativa: true,
  /** Texto curto dos selos vermelhos. */
  selo: "Promo de Natal",
  /** Chamada do selo no topo do hero (leva ao formulário). */
  chamada: "Condições especiais para começar 2027 vendendo mais",
  /** Etiqueta de presente pendurada na foto do hero. */
  etiqueta: "Presente de Natal",
  /** Preço de entrada dos planos durante a promo (R$/mês). */
  planoAPartirDe: "847",
};

// ── Valores exibidos no site ─────────────────────────────────────────────────
/** Preço de entrada dos planos fora da promo (R$/mês). */
const PLANO_REGULAR = "1.500";

/** "A partir de" dos planos: o da promo enquanto ela estiver ativa. */
export const PLANO_A_PARTIR_DE = PROMO_NATAL.ativa ? PROMO_NATAL.planoAPartirDe : PLANO_REGULAR;

/** Investimento em anúncios recomendado (R$/mês). O mínimo depende do negócio. */
export const MIDIA_RECOMENDADA = "1.000";
