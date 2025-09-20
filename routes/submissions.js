import express from "express";
import Submission from "../models/submission.js";
import Assignment from "../models/assignment.js";
import auth from "../middleware/auth.js";

const router = express.Router();

router.post("/", auth, async (req, res) => {
  try {
    if (req.user.role !== "student") {
      return res.status(403).json({ message: "Access denied" });
    }

    const { assignmentId, answer } = req.body;

    const assignment = await Assignment.findOne({
      _id: assignmentId,
      status: "Published",
    });

    if (!assignment) {
      return res
        .status(404)
        .json({ message: "Assignment not found or not published" });
    }

    const existingSubmission = await Submission.findOne({
      assignmentId,
      studentId: req.user.id,
    });

    if (existingSubmission) {
      return res
        .status(400)
        .json({ message: "You have already submitted for this assignment" });
    }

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

router.get("/", auth, async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === "student") {
      filter.studentId = req.user.id;
    } else if (req.user.role === "teacher") {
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

router.patch("/:id", auth, async (req, res) => {
  try {
    if (req.user.role !== "teacher") {
      return res.status(403).json({ message: "Access denied" });
    }

    const { reviewed } = req.body;

    const submission = await Submission.findById(req.params.id);

    if (!submission) {
      return res.status(404).json({ message: "Submission not found" });
    }

    const assignment = await Assignment.findById(submission.assignmentId);

    if (assignment.createdBy.toString() !== req.user.id.toString()) {
      return res
        .status(403)
        .json({ message: "You are not authorized to review this submission" });
    }

    submission.reviewed = reviewed;
    await submission.save();

    res.json(submission);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
