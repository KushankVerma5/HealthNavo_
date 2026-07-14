import jwt from "jsonwebtoken";
import cookie from "cookie";

const SECRET = process.env.JWT_SECRET || "healthnavo-dev-secret-change-me";

const USER_COOKIE = "healthnavo_token";
const ADMIN_COOKIE = "healthnavo_admin_token";

export function signUserToken(user) {
  return jwt.sign({ sub: user.id, phone: user.phone }, SECRET, { expiresIn: "30d" });
}

export function signAdminToken(admin) {
  return jwt.sign({ sub: admin.id, email: admin.email, role: "admin" }, SECRET, { expiresIn: "7d" });
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, SECRET);
  } catch {
    return null;
  }
}

function parseCookies(req) {
  return cookie.parse(req.headers.cookie || "");
}

export function setAuthCookie(res, token) {
  res.setHeader(
    "Set-Cookie",
    cookie.serialize(USER_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    })
  );
}

export function clearAuthCookie(res) {
  res.setHeader(
    "Set-Cookie",
    cookie.serialize(USER_COOKIE, "", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 0 })
  );
}

export function setAdminCookie(res, token) {
  res.setHeader(
    "Set-Cookie",
    cookie.serialize(ADMIN_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    })
  );
}

export function clearAdminCookie(res) {
  res.setHeader(
    "Set-Cookie",
    cookie.serialize(ADMIN_COOKIE, "", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 0 })
  );
}

export function getUserFromReq(req) {
  const cookies = parseCookies(req);
  const token = cookies[USER_COOKIE];
  if (!token) return null;
  return verifyToken(token);
}

export function getAdminFromReq(req) {
  const cookies = parseCookies(req);
  const token = cookies[ADMIN_COOKIE];
  if (!token) return null;
  const payload = verifyToken(token);
  if (!payload || payload.role !== "admin") return null;
  return payload;
}
