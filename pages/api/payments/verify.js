// MOCK payment verification — always succeeds. A real integration must verify the
// gateway's signature/webhook here before marking a booking as paid.
import { getUserFromReq } from "../../../lib/auth";

export default function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const user = getUserFromReq(req);
  if (!user) return res.status(401).json({ error: "Login required" });

  const { orderId } = req.body || {};
  if (!orderId) return res.status(400).json({ error: "orderId is required" });

  return res.status(200).json({ success: true, paymentId: `pay_${Date.now()}` });
}
