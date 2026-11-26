export type LeadSignal =
  | "greeting"
  | "product_inquiry"
  | "price_inquiry"
  | "stock_inquiry"
  | "shipping_inquiry"
  | "payment_inquiry"
  | "order_instructions"
  | "checkout_request";

export type LeadTemperature = "cold" | "warm" | "interested" | "hot";

const SIGNAL_WEIGHTS: Record<LeadSignal, { points: number; label: string }> = {
  greeting: { points: 2, label: "Sekadar menyapa" },
  product_inquiry: { points: 10, label: "Menanyakan produk" },
  price_inquiry: { points: 15, label: "Menanyakan harga" },
  stock_inquiry: { points: 20, label: "Menanyakan stok" },
  shipping_inquiry: { points: 15, label: "Menanyakan ongkir / estimasi kirim" },
  payment_inquiry: { points: 20, label: "Menanyakan metode pembayaran" },
  order_instructions: { points: 30, label: "Menanyakan cara order" },
  checkout_request: { points: 50, label: "Meminta checkout / link pembayaran" },
};

export function classifyLeadTemperature(score: number): LeadTemperature {
  if (score >= 75) return "hot";
  if (score >= 50) return "interested";
  if (score >= 25) return "warm";
  return "cold";
}

export function calculateLeadScore(
  currentScore: number,
  existingReasons: string[],
  signals: LeadSignal[]
): {
  score: number;
  temperature: LeadTemperature;
  reasons: string[];
} {
  let score = Math.max(0, Math.min(100, currentScore));
  const reasonSet = new Set(existingReasons);

  for (const signal of signals) {
    const rule = SIGNAL_WEIGHTS[signal];
    if (!rule) continue;
    score = Math.min(100, score + rule.points);
    reasonSet.add(rule.label);
  }

  return {
    score,
    temperature: classifyLeadTemperature(score),
    reasons: Array.from(reasonSet),
  };
}
