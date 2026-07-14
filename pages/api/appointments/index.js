import connectDB from "../../../lib/mongodb";
import Appointment from "../../../models/Appointment";
import Doctor from "../../../models/Doctor";

import {
  getUserFromReq,
  getAdminFromReq,
} from "../../../lib/auth";

export default async function handler(req, res) {
  try {
    await connectDB();

    if (req.method === "GET") {
      const admin = getAdminFromReq(req);

      if (admin) {
        const appointments = await Appointment.find({})
          .lean();

        return res.status(200).json({
          appointments,
        });
      }

      const user = getUserFromReq(req);

      if (!user) {
        return res.status(401).json({
          error: "Login required",
        });
      }

      const appointments = await Appointment.find({
        userId: user.sub,
      }).lean();

      return res.status(200).json({
        appointments,
      });
    }

    if (req.method === "POST") {
      const user = getUserFromReq(req);

      if (!user) {
        return res.status(401).json({
          error: "Login required",
        });
      }

      const {
        doctorId,
        date,
        slot,
        fee,
        paymentId,
      } = req.body || {};

      if (!doctorId || !date || !slot) {
        return res.status(400).json({
          error: "doctorId, date and slot are required",
        });
      }

      const doctor = await Doctor.findOne({
        id: doctorId,
      }).lean();

      if (!doctor) {
        return res.status(404).json({
          error: "Doctor not found",
        });
      }

      const appointment = await Appointment.create({
        id: `appt-${Date.now()}`,

        userId: user.sub,

        doctorId,

        doctorName: doctor.name,

        specialtyName: doctor.specialtyName,

        cityName: doctor.cityName,

        date,

        slot,

        fee: fee ?? doctor.fee,

        paymentId: paymentId || null,

        status: "confirmed",

        createdAt: new Date(),
      });

      return res.status(201).json({
        appointment,
      });
    }

    return res.status(405).json({
      error: "Method not allowed",
    });
  } catch (error) {
    console.error("Appointments API error:", error);

    return res.status(500).json({
      error: "Internal server error",
    });
  }
}







// import { readDB, writeDB } from "../../../lib/db";
// import { getUserFromReq, getAdminFromReq } from "../../../lib/auth";

// export default function handler(req, res) {
//   const db = readDB();

//   if (req.method === "GET") {
//     const admin = getAdminFromReq(req);
//     if (admin) {
//       // Admins can see every appointment across all users.
//       return res.status(200).json({ appointments: db.appointments });
//     }
//     const user = getUserFromReq(req);
//     if (!user) return res.status(401).json({ error: "Login required" });
//     const mine = db.appointments.filter((a) => a.userId === user.sub);
//     return res.status(200).json({ appointments: mine });
//   }

//   if (req.method === "POST") {
//     const user = getUserFromReq(req);
//     if (!user) return res.status(401).json({ error: "Login required" });

//     const { doctorId, date, slot, fee, paymentId } = req.body || {};
//     if (!doctorId || !date || !slot) {
//       return res.status(400).json({ error: "doctorId, date and slot are required" });
//     }
//     const doctor = db.doctors.find((d) => d.id === doctorId);
//     if (!doctor) return res.status(404).json({ error: "Doctor not found" });

//     const appointment = {
//       id: `appt-${Date.now()}`,
//       userId: user.sub,
//       doctorId,
//       doctorName: doctor.name,
//       specialtyName: doctor.specialtyName,
//       cityName: doctor.cityName,
//       date,
//       slot,
//       fee: fee ?? doctor.fee,
//       paymentId: paymentId || null,
//       status: "confirmed",
//       createdAt: new Date().toISOString(),
//     };
//     db.appointments.push(appointment);
//     writeDB(db);
//     return res.status(201).json({ appointment });
//   }

//   return res.status(405).json({ error: "Method not allowed" });
// }
