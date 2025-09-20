import express from "express";
import Assignment from "../models/assignment.js";
import auth from "../middleware/auth.js";

const router = express.Router();

// GET /api/assignments - List assignments (filtered by role)
router.get("/", auth, async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === "student") {
      // Students see only published assignments
      filter.status = "Published";
    } else if (req.user.role === "teacher") {
      // Teachers see their own assignments
      filter.createdBy = req.user.id;
    }

    const assignments = await Assignment.find(filter)
      .populate("createdBy", "name")
      .sort({ createdAt: -1 });

    res.json(assignments);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// POST /api/assignments - Create assignment (Teacher only)
router.post("/", auth, async (req, res) => {
  try {
    if (req.user.role !== "teacher") {
      return res.status(403).json({ message: "Access denied" });
    }

    const assignment = new Assignment({
      ...req.body,
      createdBy: req.user.id,
    });

    await assignment.save();
    await assignment.populate("createdBy", "name");
    res.status(201).json(assignment);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// PUT /api/assignments/:id/status - Update status (Teacher only)
router.put("/:id/status", auth, async (req, res) => {
  try {
    if (req.user.role !== "teacher") {
      return res.status(403).json({ message: "Access denied" });
    }

    const assignment = await Assignment.findOneAndUpdate(
      { _id: req.params.id, createdBy: req.user.id },
      { status: req.body.status },
      { new: true }
    ).populate("createdBy", "name");

    if (!assignment) {
      return res.status(404).json({ message: "Assignment not found" });
    }

    res.json(assignment);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/assignments/:id - Get single assignment
router.get("/:id", auth, async (req, res) => {
  try {
    let filter = { _id: req.params.id };

    if (req.user.role === "student") {
      filter.status = "Published";
    } else if (req.user.role === "teacher") {
      filter.createdBy = req.user.id;
    }

    const assignment = await Assignment.findOne(filter).populate(
      "createdBy",
      "name"
    );

    if (!assignment) {
      return res.status(404).json({ message: "Assignment not found" });
    }

    res.json(assignment);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
