import connectDB from "../../../lib/mongodb";
import User from "../../../models/User";

import { getUserFromReq } from "../../../lib/auth";

export default async function handler(req, res) {
  try {
    const payload = getUserFromReq(req);

    if (!payload) {
      return res.status(200).json({
        user: null,
      });
    }

    await connectDB();

    const user = await User.findOne({
      id: payload.sub,
    }).lean();

    return res.status(200).json({
      user: user || null,
    });
  } catch (error) {
    console.error("User me API error:", error);

    return res.status(500).json({
      error: "Internal server error",
    });
  }
}






// import { getUserFromReq } from "../../../lib/auth";
// import { readDB } from "../../../lib/db";

// export default function handler(req, res) {
//   const payload = getUserFromReq(req);
//   if (!payload) return res.status(200).json({ user: null });

//   const db = readDB();
//   const user = db.users.find((u) => u.id === payload.sub);
//   return res.status(200).json({ user: user || null });
// }
