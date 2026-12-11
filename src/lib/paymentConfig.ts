export interface CreditPlan {
  id: string;
  credits: number;
  usdPrice: number;
  inrPrice: number;
  label: string;
  priceIdEnv: string;
}

export const CREDIT_PACK_DEFAULT: CreditPlan = {
  id: "pack_25",
  credits: 25,
  usdPrice: 9,
  inrPrice: 750,
  label: "25 CV Screening Credits",
  priceIdEnv: "NEXT_PUBLIC_PADDLE_PRICE_ID_CREDITS",
};

// Free credits for every new user (set in Supabase schema default): 3.
export const FREE_CREDITS = 3;

export const CREDIT_PLANS: CreditPlan[] = [
  {
    id: "pack_10",
    credits: 10,
    usdPrice: 4,
    inrPrice: 350,
    label: "10 CV Screening Credits",
    priceIdEnv: "NEXT_PUBLIC_PADDLE_PRICE_ID_10_CREDITS",
  },
  CREDIT_PACK_DEFAULT,
  {
    id: "pack_100",
    credits: 100,
    usdPrice: 29,
    inrPrice: 2400,
    label: "100 CV Screening Credits",
    priceIdEnv: "NEXT_PUBLIC_PADDLE_PRICE_ID_100_CREDITS",
  },
];

export function getPlanPriceId(plan: CreditPlan): string {
  return process.env[plan.priceIdEnv] || "";
}

export const PAYMENT_DESTINATIONS = {
  usdt_trc20: {
    label: "USDT (TRON / TRC20)",
    networkHint: "Send exact USDT on TRC20 network only",
    address: process.env.NEXT_PUBLIC_USDT_TRC20_ADDRESS || "",
  },
  usdt_bep20: {
    label: "USDT (BNB Smart Chain / BEP20)",
    networkHint: "Send exact USDT on BEP20 (BSC) network only",
    address: process.env.NEXT_PUBLIC_USDT_BEP20_ADDRESS || "",
  },
  upi_merchant: {
    label: "UPI / Airtel Merchant (India)",
    networkHint: "Pay via any UPI app (GPay, PhonePe, Paytm, Airtel)",
    upiId: process.env.NEXT_PUBLIC_MERCHANT_UPI_ID || "",
    payeeName: process.env.NEXT_PUBLIC_MERCHANT_UPI_NAME || "ShortlistCV",
  },
};
