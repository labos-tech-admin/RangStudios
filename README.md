# RangStudios — Clothing Store (MERN)

A Bewakoof-style clothing store with:

- **Customer side (animated cartoon UI):** catalogue with filters, product pages with size selection, cart, checkout, Razorpay payment (UPI / cards / netbanking / wallets), order history with cancel, profile and password update, address book, complaints with replies.
- **Admin side:** overview stats, stock management per size (inline editing), product create/edit with **image upload from your device**, order management with status updates (customer is emailed), payment list, complaint replies (emailed), customer list.
- **Business mail:** all automatic updates are sent from `contact@rangstudios.co.in`.

## Project layout

```
rangstudios/
├── server/          Express + MongoDB API, Razorpay, mailer, uploads
│   ├── index.js
│   ├── seed.js      creates admin + sample products
│   ├── models/      User, Product, Order, Complaint
│   ├── routes/      auth, products, orders, payments, complaints, users, admin
│   ├── middleware/  auth (JWT + admin role), image upload (multer)
│   └── utils/       order/price logic, mailer
└── client/          React + Vite UI (framer-motion animations)
    └── src/
        ├── pages/   Home, Catalog, ProductDetail, Cart, Checkout, Login, Register,
        │            Dashboard (customer), AdminDashboard
        ├── components/  Navbar, CartoonBackground (animated), ProductCard, ProtectedRoute
        ├── context/     AuthContext, CartContext
        └── utils/       razorpay.js (shared payment flow)
```

## 1. Local setup

You need Node.js 18+ and a MongoDB database (MongoDB Atlas free tier works).

```bash
# server
cd server
cp .env.example .env        # then fill in your values
npm install
npm run seed                # creates admin + 5 sample products
npm run dev                 # API on http://localhost:5000

# client (new terminal)
cd client
cp .env.example .env        # leave VITE_API_URL empty for local dev
npm install
npm run dev                 # UI on http://localhost:5173
```

Log in as admin with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env`, then **change the password immediately** from My Account.

## 2. Razorpay (live payments)

1. In the Razorpay dashboard, complete KYC and activate the account.
2. **Settings → API Keys** → generate a **Live** key. Put the key id and secret in `server/.env`.
3. **Settings → Payment Methods:** enable UPI, Cards (credit, debit, prepaid), Netbanking and Wallets. Checkout shows only the methods you enable here.
4. **Settings → Webhooks** → add `https://YOUR-API-DOMAIN/api/payments/webhook`, event `payment.captured`, and set the secret as `RAZORPAY_WEBHOOK_SECRET`. The webhook marks orders paid even if the customer closes the browser after paying.

Payment amounts are calculated on the server from database prices. The payment signature is verified on the server before any order is marked paid.

## 3. Cash on delivery (COD)

Customers choose **Pay online** or **Cash on delivery** at checkout. COD orders are confirmed immediately, and the customer and admin are emailed. When the courier collects cash, the admin opens **Admin → Orders** and clicks **Mark cash collected**. Cancelling a COD order before it ships returns the stock.

## 4. Business email (contact@rangstudios.co.in)

Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` to your mailbox's SMTP details (for example, the mail provider where the domain is hosted). Order confirmations, status updates, complaint replies and new-order alerts all go from this address. If SMTP is not configured, the app still works and logs a warning.

## 5. Deploying

- **Database:** MongoDB Atlas. Put the connection string in `MONGODB_URI`.
- **API:** any Node host (Render, Railway, a VPS). Start command `npm start`. Set all variables from `server/.env.example`. Set `CLIENT_URL` to your frontend domain.
- **Frontend:** `cd client && npm run build` and host the `dist/` folder on Netlify, Vercel or any static host. Set `VITE_API_URL` to the API domain before building.
- **Images:** uploads are stored in `server/uploads/`. Hosts with ephemeral disks (Render free, Heroku) lose files on restart. For production, move uploads to Cloudinary or S3 by changing `middleware/upload.js` and the `imageUrl` helper in `routes/admin.js`.

## 6. Notes for maintenance

- Shipping: ₹49 below ₹999, free above. Change `SHIPPING_FEE` and `FREE_SHIPPING_ABOVE` in `server/utils/orderHelpers.js` and the matching values in `client/src/pages/Cart.jsx` and `Checkout.jsx`.
- Categories and genders are defined in `server/models/Product.js`. Update them there and in the admin form dropdowns.
- Stock: for Razorpay orders, stock is reduced only after the payment is verified, so abandoned checkouts do not hold inventory. For cash on delivery orders, stock is reduced when the order is placed. Cancelling an order puts the stock back.
