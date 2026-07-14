import bcrypt from "bcryptjs";

import connectDB from "../../../lib/mongodb";
import Admin from "../../../models/Admin";

import {
  signAdminToken,
  setAdminCookie,
} from "../../../lib/auth";

export default async function handler(req, res) {
  try {
    if (req.method !== "POST") {
      return res.status(405).json({
        error: "Method not allowed",
      });
    }

    await connectDB();

    const { email, password } = req.body || {};

    const admin = await Admin.findOne({
      email,
    }).lean();

    if (
      !admin ||
      !bcrypt.compareSync(
        password || "",
        admin.passwordHash
      )
    ) {
      return res.status(401).json({
        error: "Invalid email or password",
      });
    }

    const token = signAdminToken(admin);

    setAdminCookie(res, token);

    return res.status(200).json({
      success: true,

      admin: {
        id: admin.id,
        email: admin.email,
        name: admin.name,
      },
    });
  } catch (error) {
    console.error("Admin login API error:", error);

    return res.status(500).json({
      error: "Internal server error",
    });
  }
}







// import bcrypt from "bcryptjs";
// import { readDB } from "../../../lib/db";
// import { signAdminToken, setAdminCookie } from "../../../lib/auth";

// export default function handler(req, res) {
//   if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

//   const { email, password } = req.body || {};
//   const db = readDB();
//   const admin = db.admins.find((a) => a.email === email);
//   if (!admin || !bcrypt.compareSync(password || "", admin.passwordHash)) {
//     return res.status(401).json({ error: "Invalid email or password" });
//   }

//   const token = signAdminToken(admin);
//   setAdminCookie(res, token);
//   return res.status(200).json({ success: true, admin: { id: admin.id, email: admin.email, name: admin.name } });
// }
