import express from "express";
import Assignment from "../models/assignment.js";
import Submission from "../models/submission.js";
import auth from "../middleware/auth.js";

const router = express.Router();

router.get("/", auth, async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === "student") {
      filter.status = "Published";
    } else if (req.user.role === "teacher") {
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

router.put("/:id", auth, async (req, res) => {
  try {
    if (req.user.role !== "teacher") {
      return res.status(403).json({ message: "Access denied" });
    }

    const { title, description, dueDate, status } = req.body;

    const assignment = await Assignment.findOneAndUpdate(
      { _id: req.params.id, createdBy: req.user.id },
      { title, description, dueDate, status },
      { new: true, runValidators: true }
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

router.delete("/:id", auth, async (req, res) => {
  try {
    if (req.user.role !== "teacher") {
      return res.status(403).json({ message: "Access denied" });
    }

    const assignment = await Assignment.findOneAndDelete({
      _id: req.params.id,
      createdBy: req.user.id,
    });

    if (!assignment) {
      return res.status(404).json({ message: "Assignment not found" });
    }

    res.json({ message: "Assignment deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/:id/submissions", auth, async (req, res) => {
  try {
    if (req.user.role !== "teacher") {
      return res.status(403).json({ message: "Access denied" });
    }

    const assignment = await Assignment.findOne({
      _id: req.params.id,
      createdBy: req.user.id,
    });

    if (!assignment) {
      return res.status(404).json({ message: "Assignment not found" });
    }

    const submissions = await Submission.find({ assignmentId: req.params.id })
      .populate("studentId", "name")
      .select("answer reviewed studentId id createdAt")
      .sort({ createdAt: -1 });

    const formattedSubmissions = submissions.map((submission) => ({
      _id: submission.id,
      studentName: submission.studentId.name,
      answer: submission.answer,
      reviewed: submission.reviewed,
      submittedAt: submission.createdAt,
    }));

    res.json(formattedSubmissions);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
