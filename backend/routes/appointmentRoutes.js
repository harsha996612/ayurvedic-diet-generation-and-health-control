const express = require("express");
const router = express.Router();

const auth = require("../middleware/authMiddleware");
const {
  bookAppointment,
  getMyAppointments,
  updateAppointmentStatus,
} = require("../controllers/appointmentController");

router.post("/book", auth, bookAppointment);
router.get("/my", auth, getMyAppointments);
router.put("/:id/status", auth, updateAppointmentStatus);

module.exports = router;