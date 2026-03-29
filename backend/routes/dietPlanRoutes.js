const express = require("express");
const router = express.Router();

const auth = require("../middleware/authMiddleware");
const {
  createDietPlan,
  updateDietPlan,
  getDietPlansByPatient,
  getDietPlansByDoctor
} = require("../controllers/dietPlanController");

router.post("/", auth, createDietPlan);
router.put("/:id", auth, updateDietPlan);
router.get("/patient/:patientId", auth, getDietPlansByPatient);
router.get("/doctor", auth, getDietPlansByDoctor);

module.exports = router;
