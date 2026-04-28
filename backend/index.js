import express from "express";
import rootRouter from "./routes/index.js";
import cors from "cors";
import {connectDB} from "./db.js"


const app = express();
const PORT = 3000;
app.use(cors());
app.use(express.json());

async function startServer() {
  try {
    await connectDB();

    app.use("/api/v1", rootRouter);

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });

  } catch (err) {
    console.error("Failed to start server:", err);
  }
}

startServer();
