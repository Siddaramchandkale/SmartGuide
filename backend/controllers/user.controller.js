import User from "../models/User.model.js";

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
export const updateUserProfile = async (req, res) => {
  try {
    const fieldsToUpdate = {
      name: req.body.name,
      avatar: req.body.avatar,
      preferences: req.body.preferences,
    };

    const user = await User.findByIdAndUpdate(req.user.id, fieldsToUpdate, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get user stats
// @route   GET /api/users/stats
// @access  Private
export const getUserStats = async (req, res) => {
  try {
    const [resumeCount, noteCount, chatCount, quizAttempts] = await Promise.all(
      [
        mongoose.model("Resume").countDocuments({ user: req.user.id }),
        mongoose.model("Note").countDocuments({ user: req.user.id }),
        mongoose.model("ChatHistory").countDocuments({ user: req.user.id }),
        mongoose.model("QuizAttempt").find({ user: req.user.id }),
      ]
    );

    const quizStats = quizAttempts.reduce(
      (acc, attempt) => {
        acc.total++;
        if (attempt.passed) acc.passed++;
        acc.avgScore += attempt.percentage;
        return acc;
      },
      { total: 0, passed: 0, avgScore: 0 }
    );

    quizStats.avgScore =
      quizStats.total > 0 ? quizStats.avgScore / quizStats.total : 0;

    res.status(200).json({
      success: true,
      data: {
        resumes: resumeCount,
        notes: noteCount,
        chats: chatCount,
        quizzes: quizStats,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
