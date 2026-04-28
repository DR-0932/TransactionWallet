import express from "express";
import { z } from "zod";
import { Account, User } from "../db.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { JWT_SECRET } from "../config.js";
import authmiddleware from "../middleware.js";

const router = express.Router();


const signupBody = z.object({
  email: z.string().email(),
  firstname: z.string(),
  lastname: z.string(),
  password: z.string().min(6),
});

const signinBody = z.object({
  identifier: z.string(),
  password: z.string(),
});


router.post("/signup", async (req, res) => {
  const result = signupBody.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({
      message: "Invalid input",
    });
  }

  try {
    const existingUser = await User.findOne({
      username: req.body.email,
    });

    if (existingUser) {
      return res.status(411).json({
        message: "Email already taken",
      });
    }

    const hashedPassword = await bcrypt.hash(req.body.password, 10);

    const user = await User.create({
      username: req.body.email,
      password: hashedPassword,
      firstname: req.body.firstname,
      lastname: req.body.lastname,
    });

    await Account.create({
      userId: user._id,
      balance: 1 + Math.random() * 1000,
    });

    const token = jwt.sign(
      { userId: user._id },
      JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      message: "User created successfully",
      token,
    });

  } catch (err) {
    res.status(500).json({
      message: "Internal server error",
    });
  }
});


router.post("/signin", async (req, res) => {
  const result = signinBody.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({
      message: "Invalid input",
    });
  }

  try {
    const { identifier, password } = req.body;

    const user = await User.findOne({
      $or: [
        { username: identifier },
        { email: identifier },
      ],
    });

    if (!user) {
      return res.status(411).json({
        message: "Incorrect credentials",
      });
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return res.status(411).json({
        message: "Incorrect credentials",
      });
    }

    const token = jwt.sign(
      { userId: user._id },
      JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      token,
    });

  } catch (err) {
    res.status(500).json({
      message: "Internal server error",
    });
  }
});


router.get("/bulk", authmiddleware, async (req, res) => {
  const filter = req.query.filter || "";

  try {
    const users = await User.find({
      $or: [
        {
          firstname: {
            $regex: filter,
            $options: "i",
          },
        },
        {
          lastname: {
            $regex: filter,
            $options: "i",
          },
        },
      ],
    }).limit(10);

    res.json({
      users: users.map((user) => ({
        username: user.username,
        firstname: user.firstname,
        lastname: user.lastname,
        _id: user._id,
      })),
    });

  } catch (err) {
    res.status(500).json({
      message: "Internal server error",
    });
  }
});

export default router;