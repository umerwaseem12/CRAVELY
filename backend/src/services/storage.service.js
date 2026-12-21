import { randomUUID } from "node:crypto";
import { put } from "@vercel/blob";
import { ApiError } from "../utils/ApiError.js";

const EXTENSIONS = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function uploadBlogImage(file) {
  if (!file?.buffer) throw ApiError.badRequest("No image file was sent");

  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) {
    throw new ApiError(
      503,
      "Image storage is not configured. Add BLOB_READ_WRITE_TOKEN to the backend environment."
    );
  }

  const extension = EXTENSIONS[file.mimetype];
  if (!extension) throw ApiError.badRequest("Only JPG, PNG or WebP images are allowed");

  const date = new Date().toISOString().slice(0, 10);
  const key = `blog/${date}/${randomUUID()}.${extension}`;

  const blob = await put(key, file.buffer, {
    access: "public",
    contentType: file.mimetype,
    token,
    addRandomSuffix: false,
  });

  return {
    url: blob.url,
    pathname: blob.pathname,
    size: file.size,
    contentType: file.mimetype,
  };
}
