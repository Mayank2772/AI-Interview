import multer from "multer";

// Serverless deployments cannot write uploads into the application directory.
export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});
