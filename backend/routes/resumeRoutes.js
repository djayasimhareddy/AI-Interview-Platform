const express = require("express");
const router = express.Router();

const multer = require("multer");
const { protect } = require("../middleware/authMiddleware");

const {
  uploadResume,
  getResumes,
  getLatestResume,
} = require("../controllers/resumeController");

// ---------- MULTER SETUP ----------
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

// ---------- ROUTES ----------
router.post(
  "/upload",
  protect,
  upload.single("resume"),   // 🔥 THIS FIXES YOUR ERROR
  uploadResume
);

router.get("/", protect, getResumes);
router.get("/latest", protect, getLatestResume);

module.exports = router;