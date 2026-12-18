import { Prisma } from "@prisma/client";
import { ZodError } from "zod";
import { ApiError } from "../utils/ApiError.js";
import { env } from "../config/env.js";

export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
}

function formatZodError(error) {
  return error.issues.map((issue) => ({
    field: issue.path.join(".") || "body",
    message: issue.message,
  }));
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(error, req, res, next) {
  let statusCode = 500;
  let message = "Something went wrong on our side";
  let details;

  if (error instanceof ApiError) {
    statusCode = error.statusCode;
    message = error.message;
    details = error.details;
  } else if (error instanceof ZodError) {
    statusCode = 422;
    message = "Validation failed";
    details = formatZodError(error);
  } else if (typeof Prisma?.PrismaClientKnownRequestError === "function" && error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      statusCode = 409;
      message = "A record with these details already exists";
      details = { fields: error.meta?.target };
    } else if (error.code === "P2025") {
      statusCode = 404;
      message = "Record not found";
    } else if (error.code === "P2003") {
      statusCode = 409;
      message = "This record is still referenced by other data";
    }
  } else if (typeof Prisma?.PrismaClientValidationError === "function" && error instanceof Prisma.PrismaClientValidationError) {
    statusCode = 400;
    message = "Invalid data supplied to the database";
  } else if (error.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Malformed JSON body";
  } else if (error.type === "entity.too.large") {
    statusCode = 413;
    message = "Request body too large";
  }

  if (statusCode >= 500) {
    console.error("[api:error]", {
      method: req.method,
      url: req.originalUrl,
      name: error?.name,
      code: error?.code,
      message: error?.message,
      stack: error?.stack,
    });
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(details ? { details } : {}),
  });
}
