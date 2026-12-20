import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import dotenv from "dotenv";
import { connectDB } from "./config/db.js";
import pageRoutes from "./routes/pageRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import applicationRoutes from "./routes/applicationRoutes.js";
import settingsRoutes from "./routes/settingsRoutes.js";
import mediaRoutes from "./routes/mediaRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import studentRoutes from "./routes/student/studentRoutes.js";
import facultyRoutes from "./routes/faculty/facultyRoutes.js";
import boardExamRoutes from "./routes/admin/boardExamRoutes.js";
import adminStudentPortalRoutes from "./routes/admin/adminStudentPortalRoutes.js";
import adminFacultyPortalRoutes from "./routes/admin/adminFacultyPortalRoutes.js";
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";

dotenv.config();
await connectDB();

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: [
      process.env.CLIENT_URL || "http://localhost:3000",
      "http://127.0.0.1:3000",
    ],
    credentials: true,
  }),
);
app.use(morgan("dev"));
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ extended: true, limit: "15mb" }));

// Health check
app.get("/api/health", (_req, res) => {
  res.json({
    success: true,
    service: "Institutional CMS API",
    timestamp: new Date().toISOString(),
  });
});

// Core CMS & Portal Routes
app.use("/api/pages", pageRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/student", studentRoutes);
app.use("/api/faculty", facultyRoutes);
app.use("/api/admin/board-exams", boardExamRoutes);
app.use("/api/admin/student-portal", adminStudentPortalRoutes);
app.use("/api/admin/faculty-portal", adminFacultyPortalRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/media", mediaRoutes);
app.use("/api/dashboard", dashboardRoutes);

// Error Handling
app.use(notFound);
app.use(errorHandler);

const PORT = Number(process.env.PORT) || 5000;
app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});
