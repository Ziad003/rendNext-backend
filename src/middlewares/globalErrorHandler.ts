import { ErrorRequestHandler } from "express";
import config from "../config/index.js";

const globalErrorHandler: ErrorRequestHandler = (
  err,
  req,
  res,
  next
) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Something went wrong!";

  // Invalid JSON error
  if (err instanceof SyntaxError && "body" in err) {
    statusCode = 400;
    message = "Invalid JSON format!";
  }

  res.status(statusCode).json({
    success: false,
    message,
    error: config.nodeEnv === "development" ? err : undefined,
    stack: config.nodeEnv === "development"
      ? err.stack
      : undefined
  });
};

export default globalErrorHandler;