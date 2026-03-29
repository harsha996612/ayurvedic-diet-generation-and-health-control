const express = require("express");
const router = express.Router();

const { registerPatient, loginPatient, getProfile, updateProfile, deletePatient } = require("../controllers/patientController");

const auth = require("../middleware/authMiddleware");

router.post("/register", registerPatient);
router.post("/login", loginPatient);
router.get("/profile", auth, getProfile);
router.put("/profile", auth, updateProfile);
router.delete("/:id", auth, deletePatient);

module.exports = router;