import { Resume, CoverLetter } from "../models/Resume.model.js";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// @desc    Get user resumes
// @route   GET /api/resume
// @access  Private
export const getResumes = async (req, res) => {
  try {
    const resumes = await Resume.find({ user: req.user.id }).sort({
      updatedAt: -1,
    });

    res.status(200).json({
      success: true,
      data: resumes,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get resume by ID
// @route   GET /api/resume/:id
// @access  Private
export const getResumeById = async (req, res) => {
  try {
    const resume = await Resume.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found",
      });
    }

    res.status(200).json({
      success: true,
      data: resume,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Create resume
// @route   POST /api/resume
// @access  Private
export const createResume = async (req, res) => {
  try {
    const resume = await Resume.create({
      ...req.body,
      user: req.user.id,
    });

    res.status(201).json({
      success: true,
      data: resume,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update resume
// @route   PUT /api/resume/:id
// @access  Private
export const updateResume = async (req, res) => {
  try {
    let resume = await Resume.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found",
      });
    }

    resume = await Resume.findByIdAndUpdate(
      req.params.id,
      { ...req.body, version: resume.version + 1 },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      data: resume,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Delete resume
// @route   DELETE /api/resume/:id
// @access  Private
export const deleteResume = async (req, res) => {
  try {
    const resume = await Resume.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found",
      });
    }

    res.status(200).json({
      success: true,
      data: {},
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Generate resume summary with AI
// @route   POST /api/resume/generate-summary
// @access  Private
export const generateSummary = async (req, res) => {
  try {
    const { experience, skills, targetRole } = req.body;

    const prompt = `Create a professional resume summary for a ${targetRole} with the following experience and skills:
    
Experience: ${experience}
Skills: ${skills.join(", ")}

Write a compelling 2-3 sentence summary that highlights their strengths and value proposition.`;

    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    const result = await model.generateContent(prompt);
    const summary = result.response.text();

    res.status(200).json({
      success: true,
      data: { summary },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// COVER LETTER CONTROLLERS

// @desc    Get user cover letters
// @route   GET /api/resume/cover-letters
// @access  Private
export const getCoverLetters = async (req, res) => {
  try {
    const coverLetters = await CoverLetter.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .populate("resume", "personalInfo");

    res.status(200).json({
      success: true,
      data: coverLetters,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Create cover letter
// @route   POST /api/resume/cover-letters
// @access  Private
export const createCoverLetter = async (req, res) => {
  try {
    const coverLetter = await CoverLetter.create({
      ...req.body,
      user: req.user.id,
    });

    res.status(201).json({
      success: true,
      data: coverLetter,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Generate cover letter with AI
// @route   POST /api/resume/cover-letters/generate
// @access  Private
export const generateCoverLetter = async (req, res) => {
  try {
    const { resumeId, jobTitle, companyName, jobDescription, tone, length } =
      req.body;

    const resume = await Resume.findOne({
      _id: resumeId,
      user: req.user.id,
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found",
      });
    }

    const lengthGuide = {
      Short: "2-3 paragraphs",
      Medium: "3-4 paragraphs",
      Long: "4-5 paragraphs",
    };

    const prompt = `Write a ${tone.toLowerCase()} cover letter (${
      lengthGuide[length]
    }) for the following:

Job Title: ${jobTitle}
Company: ${companyName}
Job Description: ${jobDescription}

Candidate Information:
Name: ${resume.personalInfo.fullName}
Summary: ${resume.personalInfo.summary}
Key Skills: ${resume.skills.technical.slice(0, 5).join(", ")}
Recent Experience: ${resume.experience[0]?.company} - ${
      resume.experience[0]?.position
    }

Create a compelling cover letter that highlights relevant experience and skills.`;

    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    const result = await model.generateContent(prompt);
    const content = result.response.text();

    const coverLetter = await CoverLetter.create({
      user: req.user.id,
      resume: resumeId,
      jobTitle,
      companyName,
      content,
      customizations: { tone, length },
      aiGenerated: true,
    });

    res.status(201).json({
      success: true,
      data: coverLetter,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
