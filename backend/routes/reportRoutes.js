const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");

const auth = require("../middleware/authMiddleware");
const {
  uploadReport,
  getReportsByPatient,
  getReportsByDoctor,
  updateReportStatus,
  downloadReport
} = require("../controllers/reportController");

// Multer storage config
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: function (req, file, cb) {
    const allowedTypes = /pdf|jpg|jpeg|png|doc|docx/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (extname || mimetype) {
      return cb(null, true);
    }
    cb(new Error("Only PDF, JPG, PNG, DOC files are allowed"));
  }
});

router.post("/upload", auth, upload.single("file"), uploadReport);
router.get("/patient/:patientId", auth, getReportsByPatient);
router.get("/doctor", auth, getReportsByDoctor);
router.put("/:id/status", auth, updateReportStatus);
router.get("/:id/download", auth, downloadReport);

module.exports = router;
