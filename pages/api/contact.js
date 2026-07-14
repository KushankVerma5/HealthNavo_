import connectDB from "../../lib/mongodb";
import ContactMessage from "../../models/ContactMessage";
import { getAdminFromReq } from "../../lib/auth";

export default async function handler(req, res) {
  try {
    await connectDB();

    if (req.method === "POST") {
      const { name, email, message } = req.body || {};

      if (!name || !email || !message) {
        return res.status(400).json({
          error: "name, email and message are required",
        });
      }

      await ContactMessage.create({
        id: `msg-${Date.now()}`,
        name,
        email,
        message,
        createdAt: new Date(),
      });

      return res.status(201).json({
        success: true,
      });
    }

    if (req.method === "GET") {
      const admin = getAdminFromReq(req);

      if (!admin) {
        return res.status(401).json({
          error: "Admin login required",
        });
      }

      const messages = await ContactMessage.find({})
        .sort({ createdAt: -1 })
        .lean();

      return res.status(200).json({
        messages,
      });
    }

    return res.status(405).json({
      error: "Method not allowed",
    });
  } catch (error) {
    console.error("Contact API error:", error);

    return res.status(500).json({
      error: "Internal server error",
    });
  }
}






// import { readDB, writeDB } from "../../lib/db";
// import { getAdminFromReq } from "../../lib/auth";

// export default function handler(req, res) {
//   const db = readDB();

//   if (req.method === "POST") {
//     const { name, email, message } = req.body || {};
//     if (!name || !email || !message) {
//       return res.status(400).json({ error: "name, email and message are required" });
//     }
//     const entry = {
//       id: `msg-${Date.now()}`,
//       name,
//       email,
//       message,
//       createdAt: new Date().toISOString(),
//     };
//     db.contactMessages.push(entry);
//     writeDB(db);
//     return res.status(201).json({ success: true });
//   }

//   if (req.method === "GET") {
//     const admin = getAdminFromReq(req);
//     if (!admin) return res.status(401).json({ error: "Admin login required" });
//     return res.status(200).json({ messages: db.contactMessages });
//   }

//   return res.status(405).json({ error: "Method not allowed" });
// }
