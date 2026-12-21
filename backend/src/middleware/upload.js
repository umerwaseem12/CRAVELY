import multer from "multer";
import { ApiError } from "../utils/ApiError.js";

const MAX_BYTES = 2 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const ALLOWED_EXT = /\.(jpe?g|png|webp)$/i;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_BYTES, files: 1 },
  fileFilter(req, file, callback) {
    if (!ALLOWED_TYPES.includes(file.mimetype) || !ALLOWED_EXT.test(file.originalname || "")) {
      return callback(ApiError.badRequest("Only JPG, PNG or WebP images are allowed"));
    }
    callback(null, true);
  },
});

export function singleImageUpload(req, res, next) {
  upload.single("file")(req, res, (error) => {
    if (!error) return next();
    if (error instanceof multer.MulterError) {
      if (error.code === "LIMIT_FILE_SIZE") {
        return next(new ApiError(413, "Image must be 2 MB or smaller"));
      }
      return next(ApiError.badRequest(error.message));
    }
    next(error);
  });
}
