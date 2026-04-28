import "dotenv/config";

export const JWT_SECRET = process.env.JWT_SECRET;
export const MONGO_URI = process.env.MONGO_URI;

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is missing in enviornment");
}
