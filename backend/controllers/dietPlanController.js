const DietPlan = require("../models/dietPlan");
const Notification = require("../models/notification");

// Create Diet Plan
exports.createDietPlan = async (req, res) => {
  try {
    const {
      patientId, disease, recommendedFoods, preparation,
      ayurvedicHerbs, formulation, doshas, lifestyle, yoga
    } = req.body;

    const dietPlan = new DietPlan({
      patientId,
      doctorId: req.user.id,
      disease,
      recommendedFoods,
      preparation,
      ayurvedicHerbs,
      formulation,
      doshas,
      lifestyle,
      yoga
    });

    await dietPlan.save();

    // Create notification for patient
    await Notification.create({
      userId: patientId,
      userType: "patient",
      message: "Your doctor has created a new diet plan for you",
      type: "diet_updated"
    });

    res.json({ message: "Diet plan created successfully", dietPlan });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

// Update Diet Plan
exports.updateDietPlan = async (req, res) => {
  try {
    const dietPlan = await DietPlan.findOneAndUpdate(
      { _id: req.params.id, doctorId: req.user.id },
      req.body,
      { new: true }
    );

    if (!dietPlan) {
      return res.status(404).json({ message: "Diet plan not found" });
    }

    // Create notification for patient
    await Notification.create({
      userId: dietPlan.patientId,
      userType: "patient",
      message: "Your diet plan has been updated",
      type: "diet_updated"
    });

    res.json({ message: "Diet plan updated successfully", dietPlan });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

// Get Diet Plans by Patient
exports.getDietPlansByPatient = async (req, res) => {
  try {
    const dietPlans = await DietPlan.find({ patientId: req.params.patientId })
      .populate("doctorId", "name email hospital")
      .sort({ createdAt: -1 });
    res.json(dietPlans);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

// Get Diet Plans by Doctor (their own)
exports.getDietPlansByDoctor = async (req, res) => {
  try {
    const dietPlans = await DietPlan.find({ doctorId: req.user.id })
      .populate("patientId", "name email disease")
      .sort({ createdAt: -1 });
    res.json(dietPlans);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};
