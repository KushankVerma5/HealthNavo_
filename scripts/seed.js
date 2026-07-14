import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import specialties from "../data/specialties.js";
import cities from "../data/cities.js";
import blogsSeed from "../data/blogs.js";
import { generateDoctor } from "../data/doctors.js";

dotenv.config({
  path: ".env.local",
});

const MONGO_URI = process.env.MONGO_URI;

// console.log(
//   "Mongo host being loaded:",
//   MONGO_URI?.replace(/\/\/.*@/, "//***:***@")
// );

const DOCTORS_PER_COMBO = 3;

if (!MONGO_URI) {
  console.error(
    "MONGO_URI is missing. Check your .env.local file."
  );

  process.exit(1);
}

async function seedDatabase() {
  try {
    console.log("Connecting to MongoDB Atlas...");

    await mongoose.connect(MONGO_URI);

    console.log("Connected to MongoDB Atlas.");

    /*
    |--------------------------------------------------------------------------
    | SCHEMAS
    |--------------------------------------------------------------------------
    */

    const doctorSchema = new mongoose.Schema({
      id: {
        type: String,
        required: true,
        unique: true,
      },

      name: {
        type: String,
        required: true,
      },

      specialtySlug: {
        type: String,
        required: true,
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
    });

    const blogSchema = new mongoose.Schema({
      id: {
        type: String,
        required: true,
        unique: true,
      },

      slug: {
        type: String,
        required: true,
        unique: true,
      },

      title: {
        type: String,
        required: true,
      },

      category: {
        type: String,
        default: "General",
      },

      author: {
        type: String,
        default: "HealthNavo Team",
      },

      date: {
        type: String,
      },

      color: {
        type: String,
        default: "#1D8A82",
      },

      excerpt: {
        type: String,
        default: "",
      },

      content: {
        type: [String],
        default: [],
      },
    });

    const adminSchema = new mongoose.Schema({
      id: {
        type: String,
        required: true,
        unique: true,
      },

      email: {
        type: String,
        required: true,
        unique: true,
      },

      passwordHash: {
        type: String,
        required: true,
      },

      name: {
        type: String,
        required: true,
      },
    });

    /*
    |--------------------------------------------------------------------------
    | MODELS
    |--------------------------------------------------------------------------
    */

    const Doctor =
      mongoose.models.Doctor ||
      mongoose.model("Doctor", doctorSchema);

    const Blog =
      mongoose.models.Blog ||
      mongoose.model("Blog", blogSchema);

    const Admin =
      mongoose.models.Admin ||
      mongoose.model("Admin", adminSchema);

    /*
    |--------------------------------------------------------------------------
    | GENERATE DOCTORS
    |--------------------------------------------------------------------------
    */

    console.log("Generating doctors...");

    const doctors = [];

    specialties.forEach((specialty) => {
      cities.forEach((city) => {
        for (let i = 0; i < DOCTORS_PER_COMBO; i++) {
          doctors.push(
            generateDoctor(
              specialty.slug,
              city.slug,
              i
            )
          );
        }
      });
    });

    console.log(`${doctors.length} doctors generated.`);

    /*
    |--------------------------------------------------------------------------
    | PREPARE BLOGS
    |--------------------------------------------------------------------------
    */

    const blogs = blogsSeed.map((blog, index) => ({
      ...blog,
      id: `blog-${index + 1}`,
    }));

    console.log(`${blogs.length} blogs prepared.`);

    /*
    |--------------------------------------------------------------------------
    | PREPARE ADMIN
    |--------------------------------------------------------------------------
    */

    const passwordHash = await bcrypt.hash(
      "Admin@123",
      10
    );

    const admins = [
      {
        id: "admin-1",
        email: "admin@healthnavo.com",
        passwordHash,
        name: "HealthNavo Admin",
      },
    ];

    /*
    |--------------------------------------------------------------------------
    | CLEAR EXISTING SEED DATA
    |--------------------------------------------------------------------------
    */

    console.log("Clearing existing seed data...");

    await Doctor.deleteMany({});
    await Blog.deleteMany({});
    await Admin.deleteMany({});

    /*
    |--------------------------------------------------------------------------
    | INSERT DATA
    |--------------------------------------------------------------------------
    */

    console.log("Inserting doctors...");

    await Doctor.insertMany(doctors);

    console.log("Doctors inserted successfully.");

    console.log("Inserting blogs...");

    await Blog.insertMany(blogs);

    console.log("Blogs inserted successfully.");

    console.log("Inserting admin...");

    await Admin.insertMany(admins);

    console.log("Admin inserted successfully.");

    /*
    |--------------------------------------------------------------------------
    | VERIFY DATA
    |--------------------------------------------------------------------------
    */

    const doctorCount = await Doctor.countDocuments();
    const blogCount = await Blog.countDocuments();
    const adminCount = await Admin.countDocuments();

    console.log("");
    console.log("DATABASE SEED COMPLETE");
    console.log("-----------------------------");
    console.log(`Doctors: ${doctorCount}`);
    console.log(`Blogs:   ${blogCount}`);
    console.log(`Admins:  ${adminCount}`);
    console.log("-----------------------------");
  } catch (error) {
    console.error("");
    console.error("DATABASE SEED FAILED");
    console.error(error);

    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();

    console.log("MongoDB connection closed.");
  }
}

seedDatabase();