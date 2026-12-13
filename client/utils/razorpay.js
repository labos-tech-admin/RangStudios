import toast from 'react-hot-toast';
import { api, errMsg } from '../api';

const RAZORPAY_SCRIPT = 'https://checkout.razorpay.com/v1/checkout.js';

export function loadRazorpay() {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement('script');
    s.src = RAZORPAY_SCRIPT;
    s.onload = () => resolve(true);
    s.onerror = () => reject(new Error('Could not load Razorpay. Check your connection.'));
    document.body.appendChild(s);
  });
}

// Confirms the payment with the server. Retries because the free Render server can be slow to wake up.
async function confirmPayment(response, attempts = 3) {
  for (let i = 0; i < attempts; i++) {
    try {
      await api.post('/payments/verify', response, { timeout: 60000 });
      return { ok: true };
    } catch (e) {
      // A signature mismatch will not succeed on retry
      if (e?.response?.status === 400) return { ok: false, error: errMsg(e) };
      if (i < attempts - 1) await new Promise((r) => setTimeout(r, 3000));
    }
  }
  return { ok: false };
}

/**
 * Opens Razorpay Checkout for an existing pending order.
 * onPaid runs whenever the customer's money has been taken, even if the confirmation request
 * fails, so the screen never gets stuck. The server webhook marks the order paid in that case.
 */
export async function payForOrder(orderId, { onPaid, onDismiss } = {}) {
  const { data: rp } = await api.post('/payments/create', { orderId });
  await loadRazorpay();

  const rzp = new window.Razorpay({
    key: rp.keyId,
    amount: rp.amount,
    currency: rp.currency,
    name: 'RangStudios',
    description: `Order ${rp.orderNumber}`,
    order_id: rp.razorpayOrderId,
    prefill: { name: rp.customer.name, email: rp.customer.email, contact: rp.customer.contact },
    theme: { color: '#c1121f' },
    handler: async (response) => {
      const result = await confirmPayment(response);
      if (result.ok) {
        toast.success('Payment successful! 🎉');
      } else {
        toast('Payment received. We are confirming it. Check My Orders in a few minutes.', { icon: '⏳', duration: 8000 });
      }
      onPaid?.();
    },
    modal: {
      ondismiss: () => {
        toast('Payment not completed. You can pay later from My Account.', { icon: '↩️' });
        onDismiss?.();
      },
    },
  });
  rzp.on('payment.failed', (r) => toast.error(r.error?.description || 'Payment failed'));
  rzp.open();
}