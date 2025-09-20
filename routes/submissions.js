import express from "express";
import Submission from "../models/submission.js";
import Assignment from "../models/assignment.js";
import auth from "../middleware/auth.js";

const router = express.Router();

// POST /api/submissions - Submit answer (Student only)
router.post("/", auth, async (req, res) => {
  try {
    if (req.user.role !== "student") {
      return res.status(403).json({ message: "Access denied" });
    }

    const { assignmentId, answer } = req.body;

    // Check if assignment exists and is published
    const assignment = await Assignment.findOne({
      _id: assignmentId,
      status: "Published",
    });

    if (!assignment) {
      return res
        .status(404)
        .json({ message: "Assignment not found or not published" });
    }

    // Check if student already submitted
    const existingSubmission = await Submission.findOne({
      assignmentId,
      studentId: req.user.id,
    });

    if (existingSubmission) {
      return res
        .status(400)
        .json({ message: "You have already submitted for this assignment" });
    }

    // Create submission
    const submission = new Submission({
      assignmentId,
      studentId: req.user.id,
      answer,
    });

    await submission.save();
    await submission.populate("assignmentId", "title");

    res.status(201).json(submission);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/submissions - Get submissions (role-based)
router.get("/", auth, async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === "student") {
      filter.studentId = req.user.id;
    } else if (req.user.role === "teacher") {
      // Teachers can see submissions for their assignments
      const teacherAssignments = await Assignment.find({
        createdBy: req.user.id,
      });
      const assignmentIds = teacherAssignments.map((a) => a._id);
      filter.assignmentId = { $in: assignmentIds };
    }

    const submissions = await Submission.find(filter)
      .populate("assignmentId", "title")
      .populate("studentId", "name email")
      .sort({ createdAt: -1 });

    res.json(submissions);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
