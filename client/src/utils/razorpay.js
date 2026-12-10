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

/**
 * Opens Razorpay Checkout for an existing pending order.
 * UPI, cards, netbanking and wallets appear as enabled in the Razorpay dashboard.
 * onPaid runs only after the server verifies the payment signature.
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
    theme: { color: '#ff5a36' },
    handler: async (response) => {
      try {
        await api.post('/payments/verify', response);
        toast.success('Payment successful! 🎉');
        onPaid?.();
      } catch (e) {
        toast.error(errMsg(e));
      }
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
