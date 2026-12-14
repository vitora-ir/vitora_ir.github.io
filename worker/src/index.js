// بک‌اند پرداخت VITORA روی Cloudflare Workers (پلن رایگان).
// وظیفه: محاسبه‌ی مبلغ فقط روی سرور، اعتبارسنجی سفارش، و ساخت تراکنش در درگاه ایرانی.
// تا زمانی که adapter درگاه نوشته و تنظیم نشده، با خطای 503 پاسخ می‌دهد.

// قیمت‌ها باید با PRODUCTS در app.js یکی باشند؛ منبع حقیقت نهایی همین فایل است.
const PRICES = {
  'rolex-datejust-41': 12500,
  'omega-speedmaster': 11200,
  'cartier-santos': 9800,
  'seiko-prospex': 1200,
};

const ALLOWED_ORIGINS = (env) => (env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);

function cors(request, env) {
  const origin = request.headers.get('Origin') || '';
  const ok = ALLOWED_ORIGINS(env).includes(origin);
  return {
    'Access-Control-Allow-Origin': ok ? origin : 'null',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Vary': 'Origin',
  };
}
const json = (obj, status, headers) => new Response(JSON.stringify(obj), { status, headers: { ...headers, 'Content-Type': 'application/json; charset=utf-8' } });

function validate(order) {
  const { customer, items } = order || {};
  if (!customer || !items || !Array.isArray(items) || !items.length) return 'سفارش نامعتبر است.';
  if (!customer.name || typeof customer.name !== 'string' || customer.name.trim().length < 2) return 'نام معتبر نیست.';
  if (!/^09\d{9}$/.test(customer.phone || '')) return 'شماره موبایل معتبر نیست.';
  if (!customer.address || typeof customer.address !== 'string') return 'نشانی معتبر نیست.';
  if (!/^\d{10}$/.test(customer.postal || '')) return 'کد پستی معتبر نیست.';
  for (const it of items) {
    if (!Object.prototype.hasOwnProperty.call(PRICES, it.id)) return 'یکی از محصولات پیدا نشد.';
    if (!Number.isInteger(it.qty) || it.qty < 1 || it.qty > 10) return 'تعداد محصول نامعتبر است.';
  }
  return null;
}

// Adapter درگاه: بعد از انتخاب درگاه، این تابع را پیاده‌سازی کنید.
// ورودی: { orderId, amount, description, callbackUrl, mobile }
// خروجی باید { paymentUrl } باشد.
async function createPayment(_params, _env) {
  throw Object.assign(new Error('gateway-not-configured'), { status: 503 });
}

export default {
  async fetch(request, env) {
    const headers = cors(request, env);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    if (request.method !== 'POST') return json({ error: 'method-not-allowed' }, 405, headers);

    let order;
    try { order = await request.json(); } catch (e) { return json({ error: 'bad-json' }, 400, headers); }
    const problem = validate(order);
    if (problem) return json({ error: problem }, 400, headers);

    const amount = order.items.reduce((s, it) => s + PRICES[it.id] * it.qty, 0);
    const orderId = crypto.randomUUID();
    try {
      const { paymentUrl } = await createPayment({
        orderId,
        amount,
        description: 'سفارش VITORA',
        callbackUrl: env.CALLBACK_URL,
        mobile: order.customer.phone,
      }, env);
      return json({ paymentUrl, orderId }, 200, headers);
    } catch (err) {
      const status = err.status || 502;
      return json({ error: status === 503 ? 'درگاه پرداخت هنوز فعال نشده است.' : 'خطا در اتصال به درگاه.' }, status, headers);
    }
  },
};
