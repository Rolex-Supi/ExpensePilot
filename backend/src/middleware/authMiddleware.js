import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../models/User.js";

/**
 * Verifies the Bearer JWT token and attaches the authenticated user's ID to req.user.
 */
export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Not authorized, token missing" });
    }

    const token = authHeader.split(" ")[1];
    if (!token) {
      return res.status(401).json({ error: "Not authorized, token missing" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!decoded?.id || !mongoose.Types.ObjectId.isValid(decoded.id)) {
      return res.status(401).json({ error: "Not authorized, invalid token" });
    }

    const user = await User.findById(decoded.id).select("_id");
    if (!user) {
      return res.status(401).json({ error: "Not authorized, user not found" });
    }

    req.user = { id: user._id.toString() };
    next();
  } catch {
    return res.status(401).json({ error: "Not authorized, token invalid or expired" });
  }
};

/**
 * Finds a record by ID and verifies it belongs to the authenticated user.
 * Sends a 400/404/403 response and returns null when checks fail.
 */
export const findOwnedRecord = async (Model, id, userId, res) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400).json({ message: "Invalid record ID" });
    return null;
  }

  const record = await Model.findById(id);
  if (!record) {
    res.status(404).json({ message: "Not found" });
    return null;
  }

  if (!record.userId || record.userId.toString() !== userId) {
    res.status(403).json({ message: "Forbidden: access denied" });
    return null;
  }

  return record;
};
