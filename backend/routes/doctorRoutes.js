const express = require("express");
const router = express.Router();

const auth = require("../middleware/authMiddleware");
const doctorController = require("../controllers/doctorController");

router.post("/register", doctorController.registerDoctor);
router.post("/login", doctorController.loginDoctor);
router.get("/profile", auth, doctorController.getDoctorProfile);
router.post("/add", doctorController.addDoctor);
router.get("/all", doctorController.getDoctors);

module.exports = router;