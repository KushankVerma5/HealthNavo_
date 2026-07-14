import connectDB from "../../../lib/mongodb";
import Doctor from "../../../models/Doctor";
import { getAdminFromReq } from "../../../lib/auth";

export default async function handler(req, res) {
  try {
    await connectDB();

    if (req.method === "GET") {
      const {
        specialty,
        city,
        page = "1",
        pageSize = "6",
        sort,
        availableToday,
      } = req.query;

      const query = {};

      if (specialty) {
        query.specialtySlug = specialty;
      }

      if (city) {
        query.citySlug = city;
      }

      if (availableToday === "true") {
        query.availableToday = true;
      }

      const sortOptions = {};

      if (sort === "experience") {
        sortOptions.experience = -1;
      }

      if (sort === "fee_asc") {
        sortOptions.fee = 1;
      }

      if (sort === "fee_desc") {
        sortOptions.fee = -1;
      }

      if (sort === "rating") {
        sortOptions.rating = -1;
      }

      const p = Math.max(1, Number(page) || 1);
      const ps = Math.max(1, Number(pageSize) || 6);
      const skip = (p - 1) * ps;

      const total = await Doctor.countDocuments(query);

      const doctors = await Doctor.find(query)
        .sort(sortOptions)
        .skip(skip)
        .limit(ps)
        .lean();

      return res.status(200).json({
        doctors,
        total,
        page: p,
        pageSize: ps,
        totalPages: Math.max(1, Math.ceil(total / ps)),
      });
    }

    if (req.method === "POST") {
      const admin = getAdminFromReq(req);

      if (!admin) {
        return res
          .status(401)
          .json({ error: "Admin login required" });
      }

      const doc = req.body || {};

      if (!doc.name || !doc.specialtySlug || !doc.citySlug) {
        return res.status(400).json({
          error:
            "name, specialtySlug and citySlug are required",
        });
      }

      const newDoctor = await Doctor.create({
        id: `custom-${Date.now()}`,

        name: doc.name,

        specialtySlug: doc.specialtySlug,

        specialtyName:
          doc.specialtyName || doc.specialtySlug,

        tab: doc.tab || "#1D8A82",

        citySlug: doc.citySlug,

        cityName:
          doc.cityName || doc.citySlug,

        experience:
          Number(doc.experience) || 5,

        fee:
          Number(doc.fee) || 499,

        rating:
          doc.rating || "4.5",

        reviews:
          Number(doc.reviews) || 50,

        availableToday:
          Boolean(doc.availableToday),

        languages:
          doc.languages || ["English", "Hindi"],

        qualification:
          doc.qualification || "MBBS, MD",

        initials: doc.name
          .split(" ")
          .map((word) => word[0])
          .slice(0, 2)
          .join("")
          .toUpperCase(),
      });

      return res.status(201).json({
        doctor: newDoctor,
      });
    }

    return res
      .status(405)
      .json({ error: "Method not allowed" });
  } catch (error) {
    console.error("Doctors API error:", error);

    return res.status(500).json({
      error: "Internal server error",
    });
  }
}





// import { readDB, writeDB } from "../../../lib/db";
// import { getAdminFromReq } from "../../../lib/auth";

// export default function handler(req, res) {
//   const db = readDB();

//   if (req.method === "GET") {
//     const { specialty, city, page = "1", pageSize = "6", sort, availableToday } = req.query;

//     let list = db.doctors;
//     if (specialty) list = list.filter((d) => d.specialtySlug === specialty);
//     if (city) list = list.filter((d) => d.citySlug === city);
//     if (availableToday === "true") list = list.filter((d) => d.availableToday);

//     if (sort === "experience") list = [...list].sort((a, b) => b.experience - a.experience);
//     if (sort === "fee_asc") list = [...list].sort((a, b) => a.fee - b.fee);
//     if (sort === "fee_desc") list = [...list].sort((a, b) => b.fee - a.fee);
//     if (sort === "rating") list = [...list].sort((a, b) => b.rating - a.rating);

//     const p = Math.max(1, Number(page) || 1);
//     const ps = Math.max(1, Number(pageSize) || 6);
//     const start = (p - 1) * ps;
//     const paged = list.slice(start, start + ps);

//     return res.status(200).json({
//       doctors: paged,
//       total: list.length,
//       page: p,
//       pageSize: ps,
//       totalPages: Math.max(1, Math.ceil(list.length / ps)),
//     });
//   }

//   if (req.method === "POST") {
//     const admin = getAdminFromReq(req);
//     if (!admin) return res.status(401).json({ error: "Admin login required" });

//     const doc = req.body || {};
//     if (!doc.name || !doc.specialtySlug || !doc.citySlug) {
//       return res.status(400).json({ error: "name, specialtySlug and citySlug are required" });
//     }
//     const newDoctor = {
//       id: `custom-${Date.now()}`,
//       name: doc.name,
//       specialtySlug: doc.specialtySlug,
//       specialtyName: doc.specialtyName || doc.specialtySlug,
//       tab: doc.tab || "#1D8A82",
//       citySlug: doc.citySlug,
//       cityName: doc.cityName || doc.citySlug,
//       experience: Number(doc.experience) || 5,
//       fee: Number(doc.fee) || 499,
//       rating: doc.rating || "4.5",
//       reviews: Number(doc.reviews) || 50,
//       availableToday: Boolean(doc.availableToday),
//       languages: doc.languages || ["English", "Hindi"],
//       qualification: doc.qualification || "MBBS, MD",
//       initials: doc.name
//         .split(" ")
//         .map((w) => w[0])
//         .slice(0, 2)
//         .join("")
//         .toUpperCase(),
//     };
//     db.doctors.push(newDoctor);
//     writeDB(db);
//     return res.status(201).json({ doctor: newDoctor });
//   }

//   return res.status(405).json({ error: "Method not allowed" });
// }
