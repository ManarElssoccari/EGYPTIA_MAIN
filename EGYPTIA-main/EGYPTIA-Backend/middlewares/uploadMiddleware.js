import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsRoot = path.join(__dirname, "..", "uploads");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const parts = (req.baseUrl || "").split("/").filter(Boolean);
    const folder = parts.length ? parts[parts.length - 1] : "user";
    const dest = path.join(uploadsRoot, folder);
    try {
      fs.mkdirSync(dest, { recursive: true });
    } catch (e) {
      return cb(e);
    }
    cb(null, dest);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname)); 
  },
});


const fileFilter = (req, file, cb) => {
  const mime = (file.mimetype || "").toLowerCase();
  if (mime.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Only image files are allowed"), false);
  }
};


const upload = multer({ storage, fileFilter });

export default upload;
