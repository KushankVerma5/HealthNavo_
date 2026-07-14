// MOCK payment gateway. Swap this for a real integration (e.g. Razorpay/Stripe) before going live:
// - Razorpay: create an order with razorpay.orders.create({ amount, currency: "INR" })
// - Stripe: create a PaymentIntent with stripe.paymentIntents.create({ amount, currency: "inr" })
import { getUserFromReq } from "../../../lib/auth";

export default function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const user = getUserFromReq(req);
  if (!user) return res.status(401).json({ error: "Login required" });

  const { amount } = req.body || {};
  if (!amount || Number(amount) <= 0) return res.status(400).json({ error: "A valid amount is required" });

  const order = {
    orderId: `order_${Date.now()}`,
    amount: Number(amount),
    currency: "INR",
    status: "created",
  };
  return res.status(200).json({ order });
}
