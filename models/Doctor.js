import mongoose from "mongoose";

const DoctorSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
    },

    specialtySlug: {
      type: String,
      required: true,
      index: true,
    },

    specialtyName: {
      type: String,
      required: true,
    },

    tab: {
      type: String,
      default: "#1D8A82",
    },

    citySlug: {
      type: String,
      required: true,
      index: true,
    },

    cityName: {
      type: String,
      required: true,
    },

    experience: {
      type: Number,
      default: 5,
    },

    fee: {
      type: Number,
      default: 499,
    },

    rating: {
      type: String,
      default: "4.5",
    },

    reviews: {
      type: Number,
      default: 0,
    },

    availableToday: {
      type: Boolean,
      default: false,
    },

    languages: {
      type: [String],
      default: ["English", "Hindi"],
    },

    qualification: {
      type: String,
      default: "MBBS, MD",
    },

    initials: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.Doctor ||
  mongoose.model("Doctor", DoctorSchema);