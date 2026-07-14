import connectDB from "../../../lib/mongodb";
import Blog from "../../../models/Blog";
import { getAdminFromReq } from "../../../lib/auth";

export default async function handler(req, res) {
  try {
    await connectDB();

    if (req.method === "GET") {
      const blogs = await Blog.find({})
        .sort({ createdAt: -1 })
        .lean();

      return res.status(200).json({
        blogs,
      });
    }

    if (req.method === "POST") {
      const admin = getAdminFromReq(req);

      if (!admin) {
        return res
          .status(401)
          .json({ error: "Admin login required" });
      }

      const b = req.body || {};

      if (!b.title || !b.slug) {
        return res.status(400).json({
          error: "title and slug are required",
        });
      }

      const existingBlog = await Blog.findOne({
        slug: b.slug,
      }).lean();

      if (existingBlog) {
        return res.status(409).json({
          error: "A blog with this slug already exists",
        });
      }

      const newBlog = await Blog.create({
        id: `blog-${Date.now()}`,

        slug: b.slug,

        title: b.title,

        category: b.category || "General",

        author: b.author || "HealthNavo Team",

        date:
          b.date ||
          new Date().toISOString().slice(0, 10),

        color: b.color || "#1D8A82",

        excerpt: b.excerpt || "",

        content: Array.isArray(b.content)
          ? b.content
          : [b.content || ""],
      });

      return res.status(201).json({
        blog: newBlog,
      });
    }

    return res.status(405).json({
      error: "Method not allowed",
    });
  } catch (error) {
    console.error("Blogs API error:", error);

    if (error?.code === 11000) {
      return res.status(409).json({
        error: "A blog with this slug already exists",
      });
    }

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
//     return res.status(200).json({ blogs: db.blogs });
//   }

//   if (req.method === "POST") {
//     const admin = getAdminFromReq(req);
//     if (!admin) return res.status(401).json({ error: "Admin login required" });

//     const b = req.body || {};
//     if (!b.title || !b.slug) return res.status(400).json({ error: "title and slug are required" });
//     if (db.blogs.some((x) => x.slug === b.slug)) {
//       return res.status(409).json({ error: "A blog with this slug already exists" });
//     }
//     const newBlog = {
//       id: `blog-${Date.now()}`,
//       slug: b.slug,
//       title: b.title,
//       category: b.category || "General",
//       author: b.author || "HealthNavo Team",
//       date: b.date || new Date().toISOString().slice(0, 10),
//       color: b.color || "#1D8A82",
//       excerpt: b.excerpt || "",
//       content: Array.isArray(b.content) ? b.content : [b.content || ""],
//     };
//     db.blogs.unshift(newBlog);
//     writeDB(db);
//     return res.status(201).json({ blog: newBlog });
//   }

//   return res.status(405).json({ error: "Method not allowed" });
// }
