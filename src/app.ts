import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import ApiError from "./utils/apiError";
import globalErrorHandler from "./middlewares/globalError.middleware";
import routes from "./routes/v1";
import path from "path";

const app = express();

app.use(cors());
app.use(express.json());

// FIX: Use process.cwd() for robust path resolution to the uploads folder.
const uploadsPath = path.join(process.cwd(), 'public', 'uploads');
app.use('/api/v1/uploads', express.static(uploadsPath));

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is running ",
  });
});

app.use("/api/v1", routes);

app.use((req: Request, res: Response, next: NextFunction) => {
  next(new ApiError(404, `Can't find ${req.originalUrl} on this server!`));
});

app.use(globalErrorHandler);

export default app;