import express from "express";
import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";
import { errorHandler } from "./middlewares/errorHandler";
import authRoutes from "./routes/auth";
import contestRoutes from "./routes/contests";
import userRoutes from "./routes/users";
import adminRoutes from "./routes/admin";

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json());

//Rate limiting
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 200 }));

//Routes
app.use("/auth", authRoutes);
app.use("/contests", contestRoutes);
app.use("/users", userRoutes);
app.use("/admin", adminRoutes);

// Global error handler
app.use(errorHandler);

export default app;
