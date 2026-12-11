export interface CreditPlan {
  id: string;
  credits: number;
  usdPrice: number;
  inrPrice: number;
  label: string;
}

export const CREDIT_PACK_DEFAULT: CreditPlan = {
  id: "pack_25",
  credits: 25,
  usdPrice: 9,
  inrPrice: 750,
  label: "25 CV Screening Credits",
};

export const PAYMENT_DESTINATIONS = {
  usdt_trc20: {
    label: "USDT (TRON / TRC20)",
    networkHint: "Send exact 9 USDT on TRC20 network only",
    address: process.env.NEXT_PUBLIC_USDT_TRC20_ADDRESS || "",
  },
  usdt_bep20: {
    label: "USDT (BNB Smart Chain / BEP20)",
    networkHint: "Send exact 9 USDT on BEP20 (BSC) network only",
    address: process.env.NEXT_PUBLIC_USDT_BEP20_ADDRESS || "",
  },
  upi_merchant: {
    label: "UPI / Airtel Merchant (India)",
    networkHint: "Pay ₹750 via any UPI app (GPay, PhonePe, Paytm, Airtel)",
    upiId: process.env.NEXT_PUBLIC_MERCHANT_UPI_ID || "",
    payeeName: process.env.NEXT_PUBLIC_MERCHANT_UPI_NAME || "ShortlistCV",
  },
};
