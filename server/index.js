require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const cookieParser=require('cookie-parser');

const userRoute=require('./routes/auth');
const boardRoute=require('./routes/boards');
const columnRoute=require('./routes/column');
const taskRoute=require('./routes/task');

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());
app.use(cookieParser())

app.get("/", (req, res) => {
  res.send("BoardBuddy API is running");
});

app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/api/auth", userRoute);
app.use("/api/boards",boardRoute);
app.use("/api/boards/:boardId/columns",columnRoute);
app.use("/api/boards/:boardId/tasks",taskRoute);
 
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(process.env.PORT, () =>
      console.log(`Server running on port ${process.env.PORT}`)
    );
  })
  .catch((err) => console.log("DB connection error:", err.message));