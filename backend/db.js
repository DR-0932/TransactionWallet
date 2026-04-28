import mongoose from "mongoose";
import { MONGO_URI } from "./config.js";

export async function connectDB() {
  try {
    console.log("Connecting to MongoDB");
    await mongoose.connect(MONGO_URI);
    console.log("MongoDB connected");
  } catch (err) {
    console.error("connection error:", err);
    process.exit(1);
  }
}

//user Scchema
//user Scchema
//user Scchema
const userSchema = new mongoose.Schema({
  firstname: {   
    type: String,
    required: true,
  },
  lastname: {
    type: String,
    required: true,
  },
  username: {
    type: String,
    required: true,
    unique:true,
    minLength: 3,
    maxLength: 30
  },
  password: {
    type: String,
    required: true,
  },
  
  age: {
    type: Number,
  },
});

//Account schema
//Account schema
//Account schema
const accountSchema = new mongoose.Schema({

  userId:{
    type:mongoose.Schema.Types.ObjectId,
    ref:'User',
    required:true
  },
  balance:{
    default:0,
    type:Number,
    required:true
  }

})


export const Account = mongoose.model("Account",accountSchema);
export const User = mongoose.model("User", userSchema);