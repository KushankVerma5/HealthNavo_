// Demo OTP endpoint. In production, integrate an SMS provider (e.g. MSG91, Twilio) here
// and store a real, time-limited, hashed OTP instead of accepting any 4-digit code.
export default function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { phone } = req.body || {};
  if (!phone || String(phone).length < 10) {
    return res.status(400).json({ error: "Enter a valid 10-digit phone number" });
  }

  // Demo mode: no real SMS is sent. Any 4-digit code is accepted in verify-otp.
  return res.status(200).json({ success: true, message: "OTP sent (demo mode)" });
}
