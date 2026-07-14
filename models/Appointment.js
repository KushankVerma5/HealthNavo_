import mongoose from "mongoose";

const AppointmentSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    userId: {
      type: String,
      required: true,
      index: true,
    },

    doctorId: {
      type: String,
      required: true,
      index: true,
    },

    doctorName: {
      type: String,
      required: true,
    },

    specialtyName: {
      type: String,
      required: true,
    },

    cityName: {
      type: String,
      required: true,
    },

    date: {
      type: String,
      required: true,
    },

    slot: {
      type: String,
      required: true,
    },

    fee: {
      type: Number,
      required: true,
    },

    paymentId: {
      type: String,
      default: null,
    },

    status: {
      type: String,
      default: "confirmed",
    },

    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: false,
  }
);

export default mongoose.models.Appointment ||
  mongoose.model("Appointment", AppointmentSchema);