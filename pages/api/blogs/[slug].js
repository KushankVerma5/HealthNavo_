import connectDB from "../../../lib/mongodb";
import Blog from "../../../models/Blog";
import { getAdminFromReq } from "../../../lib/auth";

export default async function handler(req, res) {
  try {
    await connectDB();

    const { slug } = req.query;

    if (req.method === "GET") {
      const blog = await Blog.findOne({
        slug,
      }).lean();

      if (!blog) {
        return res.status(404).json({
          error: "Blog not found",
        });
      }

      return res.status(200).json({
        blog,
      });
    }

    const admin = getAdminFromReq(req);

    if (!admin) {
      return res.status(401).json({
        error: "Admin login required",
      });
    }

    if (req.method === "PUT") {
      /*
       * Preserve the current slug.
       *
       * Your old code did:
       *
       * { ...oldBlog, ...req.body, slug }
       *
       * Therefore req.body was not allowed to replace
       * the slug from the URL.
       */

      const blog = await Blog.findOneAndUpdate(
        {
          slug,
        },
        {
          $set: {
            ...req.body,
            slug,
          },
        },
        {
          new: true,
          runValidators: true,
        }
      ).lean();

      if (!blog) {
        return res.status(404).json({
          error: "Blog not found",
        });
      }

      return res.status(200).json({
        blog,
      });
    }

    if (req.method === "DELETE") {
      const removed = await Blog.findOneAndDelete({
        slug,
      }).lean();

      if (!removed) {
        return res.status(404).json({
          error: "Blog not found",
        });
      }

      return res.status(200).json({
        removed,
      });
    }

    return res.status(405).json({
      error: "Method not allowed",
    });
  } catch (error) {
    console.error("Blog API error:", error);

    return res.status(500).json({
      error: "Internal server error",
    });
  }
}






// import { readDB, writeDB } from "../../../lib/db";
// import { getAdminFromReq } from "../../../lib/auth";

// export default function handler(req, res) {
//   const { slug } = req.query;
//   const db = readDB();
//   const index = db.blogs.findIndex((b) => b.slug === slug);

//   if (req.method === "GET") {
//     if (index === -1) return res.status(404).json({ error: "Blog not found" });
//     return res.status(200).json({ blog: db.blogs[index] });
//   }

//   const admin = getAdminFromReq(req);
//   if (!admin) return res.status(401).json({ error: "Admin login required" });
//   if (index === -1) return res.status(404).json({ error: "Blog not found" });

//   if (req.method === "PUT") {
//     db.blogs[index] = { ...db.blogs[index], ...req.body, slug };
//     writeDB(db);
//     return res.status(200).json({ blog: db.blogs[index] });
//   }

//   if (req.method === "DELETE") {
//     const [removed] = db.blogs.splice(index, 1);
//     writeDB(db);
//     return res.status(200).json({ removed });
//   }

//   return res.status(405).json({ error: "Method not allowed" });
// }
