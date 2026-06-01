import express from "express";
import multer from "multer";
import Port from "../models/Port.js";

const router = express.Router();

const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

const upload = multer({ storage });

router.post("/check-email", async (req, res) => {
  try {
    const { email } = req.body;

    const port = await Port.findOne({ email });

    if (port) {
      return res.json({
        exists: true,
        port
      });
    }

    res.json({
      exists: false
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error
    });
  }
});

router.post(
  "/register",
  upload.fields([
    { name: "profileImage", maxCount: 1 },
    { name: "projectImage1", maxCount: 1 },
    { name: "projectImage2", maxCount: 1 }
  ]),
  async (req, res) => {
    try {
      const {
        name,
        email,
        phone,
        role,
        about,
        skills,
        education,
        experience,
        projectTitle1,
        projectDesc1,
        projectTitle2,
        projectDesc2
      } = req.body;

      const existingPort = await Port.findOne({ email });

      if (existingPort) {
        return res.status(400).json({
          message: "Portfolio already exists"
        });
      }

      const profileImage = req.files.profileImage
        ? req.files.profileImage[0].filename
        : "";

      const projectImage1 = req.files.projectImage1
        ? req.files.projectImage1[0].filename
        : "";

      const projectImage2 = req.files.projectImage2
        ? req.files.projectImage2[0].filename
        : "";

      const newPort = new Port({
        name,
        email,
        phone,
        role,
        about,
        skills: skills ? skills.split(",").map((skill) => skill.trim()) : [],
        education: education ? education.split(",").map((edu) => edu.trim()) : [],
        experience,
        profileImage,
        projects: [
          {
            title: projectTitle1,
            description: projectDesc1,
            image: projectImage1
          },
          {
            title: projectTitle2,
            description: projectDesc2,
            image: projectImage2
          }
        ]
      });

      await newPort.save();

      res.status(201).json({
        message: "Portfolio created successfully",
        port: newPort
      });
    } catch (error) {
      res.status(500).json({
        message: "Registration failed",
        error
      });
    }
  }
);

router.get("/portfolio/:email", async (req, res) => {
  try {
    const port = await Port.findOne({ email: req.params.email });

    if (!port) {
      return res.status(404).json({
        message: "Portfolio not found"
      });
    }

    res.json(port);
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error
    });
  }
});

export default router;