import express from 'express';
import { Account } from '../db.js';
import mongoose from 'mongoose';
import authmiddleware from "../middleware.js";

const router = express.Router();



router.get("/balance", authmiddleware, async (req, res) => {
  try {
    const account = await Account.findOne({ userId: req.userId });

    if (!account) {
      return res.status(404).json({
        message: "Account not found",
      });
    }

    res.json({
      balance: account.balance,
    });

  } catch (err) {
    res.status(500).json({
      message: "Internal server error",
    });
  }
});



router.post("/transfer", authmiddleware, async (req, res) => {
  const session = await mongoose.startSession();

  try {
    let result;

    await session.withTransaction(async () => {
      const amount = Number(req.body.amount);
      const toObjectId = new mongoose.Types.ObjectId(req.body.to);

      const account = await Account.findOne({ userId: req.userId }).session(session);
      if (!account || account.balance < amount) {
        throw new Error("Insufficient funds");
      }

      const toAccount = await Account.findOne({ userId: toObjectId }).session(session);
      if (!toAccount) {
        throw new Error("Invalid account");
      }

      await Account.updateOne(
        { userId: req.userId },
        { $inc: { balance: -amount } },
        { session }
      );

      await Account.updateOne(
        { userId: toObjectId },
        { $inc: { balance: amount } },
        { session }
      );

      result = { message: "transfer complete" };
    });

    res.json(result); 

  } catch (err) {
    res.status(400).json({
      message: err.message,
    });

  } finally {
    session.endSession();
  }
});

export default router;