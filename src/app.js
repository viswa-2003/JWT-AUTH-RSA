import express from "express";
import cors from "cors";
import authRoutes from "./routes/authRoutes.js";
import apiRoutes from "./routes/apiRoutes.js";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => res.send("OK"));

app.use("/auth", authRoutes);
app.use("/api", apiRoutes);

export default app;
