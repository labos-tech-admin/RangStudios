import nodemailer from 'nodemailer';

// Business mailbox (contact@rangstudios.co.in) is used for all customer and admin updates.
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 465),
  secure: Number(process.env.SMTP_PORT || 465) === 465,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
});

export async function sendMail({ to, subject, html }) {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.warn('[mailer] SMTP not configured, skipping mail:', subject);
    return;
  }
  try {
    await transporter.sendMail({
      from: process.env.MAIL_FROM || process.env.SMTP_USER,
      to,
      subject,
      html,
    });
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
