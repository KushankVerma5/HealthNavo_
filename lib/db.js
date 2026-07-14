import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";
import specialties from "../data/specialties";
import cities from "../data/cities";
import blogsSeed from "../data/blogs";
import { generateDoctor } from "../data/doctors";

const DB_DIR = path.join(process.cwd(), "data-store");
const DB_FILE = path.join(DB_DIR, "db.json");

const DOCTORS_PER_COMBO = 3; // how many doctors to pre-seed per (specialty, city) pair

function buildSeedData() {
  const doctors = [];
  specialties.forEach((s) => {
    cities.forEach((c) => {
      for (let i = 0; i < DOCTORS_PER_COMBO; i++) {
        doctors.push(generateDoctor(s.slug, c.slug, i));
      }
    });
  });

  const admins = [
    {
      id: "admin-1",
      email: "admin@healthnavo.com",
      // default password: Admin@123 — change this after first login in a real deployment
      passwordHash: bcrypt.hashSync("Admin@123", 10),
      name: "HealthNavo Admin",
    },
  ];

  return {
    doctors,
    blogs: blogsSeed.map((b, i) => ({ ...b, id: `blog-${i + 1}` })),
    users: [],
    appointments: [],
    contactMessages: [],
    admins,
  };
}

function ensureDB() {
  if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });
  if (!fs.existsSync(DB_FILE)) {
    const seed = buildSeedData();
    fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2), "utf-8");
  }
}

export function readDB() {
  ensureDB();
  const raw = fs.readFileSync(DB_FILE, "utf-8");
  return JSON.parse(raw);
}

export function writeDB(db) {
  ensureDB();
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), "utf-8");
}

export function resetDB() {
  const seed = buildSeedData();
  writeDB(seed);
  return seed;
}
