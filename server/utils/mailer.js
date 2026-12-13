// Sends email through Resend's HTTPS API.
// Render blocks outgoing SMTP ports, so SMTP (Gmail) cannot connect from the live server.
// Set RESEND_API_KEY and MAIL_FROM in the environment.

const RESEND_URL = 'https://api.resend.com/emails';

export async function sendMail({ to, subject, html }) {
  if (!process.env.RESEND_API_KEY) {
    console.warn('[mailer] RESEND_API_KEY not set, skipping mail:', subject);
    return;
  }
  try {
    const res = await fetch(RESEND_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: process.env.MAIL_FROM || 'RangStudios <contact@rangstudios.co.in>',
        to: Array.isArray(to) ? to : [to],
        subject,
        html,
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) {
      const text = await res.text();
      console.error('[mailer] failed:', res.status, text);
    }
  } catch (err) {
    // Mail failure must never break an order or payment
    console.error('[mailer] failed:', err.message);
  }
}

export function orderMailHtml(order, heading) {
  const rows = order.items
    .map((i) => `<tr><td>${i.name} (${i.size}) x ${i.qty}</td><td align="right">₹${i.price * i.qty}</td></tr>`)
    .join('');
  return `
    <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto">
      <h2 style="color:#ff5a36">RangStudios</h2>
      <h3>${heading}</h3>
      <p>Order <b>${order.orderNumber}</b> &middot; Status: <b>${order.status}</b> &middot; Payment: <b>${order.paymentStatus}</b></p>
      <table width="100%" style="border-collapse:collapse">${rows}
        <tr><td><b>Total</b></td><td align="right"><b>₹${order.total}</b></td></tr>
      </table>
      <p style="color:#777;font-size:12px">Questions? Reply to this email or write to contact@rangstudios.co.in</p>
    </div>`;
}