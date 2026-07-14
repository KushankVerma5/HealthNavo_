import connectDB from "../../../lib/mongodb";
import User from "../../../models/User";

import {
  signUserToken,
  setAuthCookie,
} from "../../../lib/auth";

export default async function handler(req, res) {
  try {
    if (req.method !== "POST") {
      return res.status(405).json({
        error: "Method not allowed",
      });
    }

    const { phone, otp } = req.body || {};

    if (
      !phone ||
      !otp ||
      String(otp).length !== 4
    ) {
      return res.status(400).json({
        error: "Enter the 4-digit OTP",
      });
    }

    await connectDB();

    let user = await User.findOne({
      phone,
    });

    if (!user) {
      user = await User.create({
        id: `user-${Date.now()}`,
        phone,
        createdAt: new Date(),
      });
    }

    const token = signUserToken(user);

    setAuthCookie(res, token);

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("Verify OTP API error:", error);

    if (error?.code === 11000) {
      return res.status(409).json({
        error: "User already exists",
      });
    }

    return res.status(500).json({
      error: "Internal server error",
    });
  }
}






// import { readDB, writeDB } from "../../../lib/db";
// import { signUserToken, setAuthCookie } from "../../../lib/auth";

// export default function handler(req, res) {
//   if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

//   const { phone, otp } = req.body || {};
//   if (!phone || !otp || String(otp).length !== 4) {
//     return res.status(400).json({ error: "Enter the 4-digit OTP" });
//   }

//   const db = readDB();
//   let user = db.users.find((u) => u.phone === phone);
//   if (!user) {
//     user = { id: `user-${Date.now()}`, phone, createdAt: new Date().toISOString() };
//     db.users.push(user);
//     writeDB(db);
//   }

//   const token = signUserToken(user);
//   setAuthCookie(res, token);
//   return res.status(200).json({ success: true, user });
// }
