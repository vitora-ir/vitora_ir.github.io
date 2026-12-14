# بک‌اند پرداخت VITORA (Cloudflare Workers — رایگان)

## وضعیت
- محاسبه‌ی مبلغ و اعتبارسنجی سفارش روی سرور انجام می‌شود.
- adapter درگاه (`createPayment` در `src/index.js`) هنوز نوشته نشده و تا آن زمان خطای 503 برمی‌گرداند.

## راه‌اندازی
1. یک حساب رایگان Cloudflare بسازید و Wrangler را نصب کنید: `npm i -g wrangler`
2. `wrangler login`
3. متغیرها را تنظیم کنید: `ALLOWED_ORIGINS`، `CALLBACK_URL` و کلیدهای درگاه با `wrangler secret put`
4. انتشار: `wrangler deploy`
5. آدرس Worker را در `config.js` در فیلد `paymentEndpoint` بگذارید.

## نکته
PRICES در `src/index.js` باید با قیمت‌های `app.js` یکی باشد. در نسخه‌ی بعدی منبع واحد قیمت را می‌سازیم.
