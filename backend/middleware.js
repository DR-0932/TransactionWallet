import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { JWT_SECRET } from "./config.js";

const authmiddleware = (req, res, next) => {
  const authheader = req.headers.authorization;

  if (!authheader || !authheader.startsWith("Bearer ")) {
    return res.status(403).json({ message: "Unauthorized" });
  }

  const token = authheader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    console.log("Decoded userId:", decoded.userId);

    req.userId = new mongoose.Types.ObjectId(decoded.userId); 

    next();
  } catch (err) {
    return res.status(403).json({ message: "invalid token" }); 
  }
};

export default authmiddleware;