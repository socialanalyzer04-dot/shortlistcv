# ShortlistCV (`shortlst.cv`) — Est. 2021

AI-powered batch resume screening and candidate ranking SaaS built with Next.js 15 (App Router), TypeScript, Tailwind CSS (`#3b82f6` accent), Supabase, OpenAI (`gpt-4o-mini` Structured Outputs), Paddle Billing, USDT (TRC20/BEP20), Airtel Merchant UPI, `unpdf`, and `@react-pdf/renderer`.

## Direct Upload to GitHub & Vercel Hosting

1. Extract `shortlistcv-project.zip` and upload all files to a new GitHub repository.
2. Run `supabase/schema.sql` inside your **Supabase Dashboard → SQL Editor**.
3. Import the repository into **Vercel**, copy `.env.example` keys into **Vercel → Settings → Environment Variables**, and deploy.
4. In **Supabase → Authentication → URL Configuration**, set Site URL to `https://shortlst.cv` and add `https://shortlst.cv/auth/callback` to Redirect URLs.
5. In **src/lib/support.ts**, fill in your WhatsApp, Telegram, Gmail, X, Discord, and Facebook links, and set your USDT/UPI values in Vercel env vars.
