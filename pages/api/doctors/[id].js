import connectDB from "../../../lib/mongodb";
import Doctor from "../../../models/Doctor";
import { getAdminFromReq } from "../../../lib/auth";

export default async function handler(req, res) {
  try {
    await connectDB();

    const { id } = req.query;

    if (req.method === "GET") {
      const doctor = await Doctor.findOne({ id }).lean();

      if (!doctor) {
        return res
          .status(404)
          .json({ error: "Doctor not found" });
      }

      return res.status(200).json({
        doctor,
      });
    }

    const admin = getAdminFromReq(req);

    if (!admin) {
      return res
        .status(401)
        .json({ error: "Admin login required" });
    }

    if (req.method === "PUT") {
      const doctor = await Doctor.findOneAndUpdate(
        { id },
        {
          $set: {
            ...req.body,

            /*
             * The existing id must never be changed
             * through the request body.
             */
            id,
          },
        },
        {
          new: true,
          runValidators: true,
        }
      ).lean();

      if (!doctor) {
        return res
          .status(404)
          .json({ error: "Doctor not found" });
      }

      return res.status(200).json({
        doctor,
      });
    }

    if (req.method === "DELETE") {
      const removed = await Doctor.findOneAndDelete({
        id,
      }).lean();

      if (!removed) {
        return res
          .status(404)
          .json({ error: "Doctor not found" });
      }

      return res.status(200).json({
        removed,
      });
    }

    return res
      .status(405)
      .json({ error: "Method not allowed" });
  } catch (error) {
    console.error("Doctor API error:", error);

    return res.status(500).json({
      error: "Internal server error",
    });
  }
}






// import { readDB, writeDB } from "../../../lib/db";
// import { getAdminFromReq } from "../../../lib/auth";

// export default function handler(req, res) {
//   const { id } = req.query;
//   const db = readDB();
//   const index = db.doctors.findIndex((d) => d.id === id);

//   if (req.method === "GET") {
//     if (index === -1) return res.status(404).json({ error: "Doctor not found" });
//     return res.status(200).json({ doctor: db.doctors[index] });
//   }

//   const admin = getAdminFromReq(req);
//   if (!admin) return res.status(401).json({ error: "Admin login required" });
//   if (index === -1) return res.status(404).json({ error: "Doctor not found" });

//   if (req.method === "PUT") {
//     db.doctors[index] = { ...db.doctors[index], ...req.body, id };
//     writeDB(db);
//     return res.status(200).json({ doctor: db.doctors[index] });
//   }

//   if (req.method === "DELETE") {
//     const [removed] = db.doctors.splice(index, 1);
//     writeDB(db);
//     return res.status(200).json({ removed });
//   }

//   return res.status(405).json({ error: "Method not allowed" });
// }
