import { getAdminFromReq } from "../../../lib/auth";

export default function handler(req, res) {
  const payload = getAdminFromReq(req);
  if (!payload) return res.status(200).json({ admin: null });
  return res.status(200).json({ admin: { id: payload.sub, email: payload.email } });
}
