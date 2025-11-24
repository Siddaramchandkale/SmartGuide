import { Quiz, QuizAttempt } from "../models/Quiz.model.js";
import { GoogleGenerativeAI } from "@google/generative-ai";

// Helper function to get Gemini AI instance at runtime
function getGeminiAI() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured");
  }
  return new GoogleGenerativeAI(apiKey);
}

// @desc    Get user's quiz history with attempts
// @route   GET /api/quiz/history
// @access  Private
export const getQuizHistory = async (req, res) => {
  try {
    const attempts = await QuizAttempt.find({ user: req.user.id })
      .populate({
        path: "quiz",
        select: "title techStack difficulty questions passingScore",
      })
      .sort({ createdAt: -1 })
      .lean();

    // Format the response with detailed history
    const history = attempts.map((attempt) => ({
      attemptId: attempt._id,
      quizTitle: attempt.quiz.title,
      techStack: attempt.quiz.techStack,
      difficulty: attempt.quiz.difficulty,
      score: attempt.score,
      percentage: attempt.percentage,
      passed: attempt.passed,
      passingScore: attempt.quiz.passingScore,
      completedAt: attempt.completedAt,
      timeSpent: attempt.timeSpent,
      totalQuestions: attempt.quiz.questions.length,
      answers: attempt.answers.map((ans, index) => ({
        questionIndex: ans.questionIndex,
        question: attempt.quiz.questions[ans.questionIndex]?.question,
        options: attempt.quiz.questions[ans.questionIndex]?.options,
        userAnswer: ans.selectedAnswer,
        correctAnswer: attempt.quiz.questions[ans.questionIndex]?.correctAnswer,
        isCorrect: ans.isCorrect,
        explanation: attempt.quiz.questions[ans.questionIndex]?.explanation,
      })),
    }));

    res.status(200).json({
      success: true,
      data: history,
      total: history.length,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Generate and start a quiz instantly
// @route   POST /api/quiz/start
// @access  Private
export const startQuiz = async (req, res) => {
  try {
    const { techStack, difficulty, numberOfQuestions = 10 } = req.body;

    if (!techStack || !difficulty) {
      return res.status(400).json({
        success: false,
        message: "Technology and difficulty are required",
      });
    }

    // Generate questions using AI
    const genAI = getGeminiAI();
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `Generate ${numberOfQuestions} multiple-choice quiz questions about ${techStack} at ${difficulty} level.

For each question, provide:
1. The question text
2. Four options (A, B, C, D)
3. The correct answer index (0-3)
4. A brief explanation of why the answer is correct

Format the response as a valid JSON array with this structure:
[
  {
    "question": "Question text here?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswer": 0,
    "explanation": "Explanation here",
    "points": 1
  }
]

Make sure the questions are:
- Clear and unambiguous
- ${
      difficulty === "Beginner"
        ? "Focus on fundamental concepts"
        : difficulty === "Intermediate"
        ? "Include practical scenarios and common patterns"
        : "Cover advanced concepts, edge cases, and optimization"
    }
- Relevant to real-world ${techStack} development
- Educational and informative

Return ONLY the JSON array, no additional text.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Parse the JSON response
    let questions;
    try {
      const jsonText = text
        .replace(/```json\n?/g, "")
        .replace(/```\n?/g, "")
        .trim();
      questions = JSON.parse(jsonText);
    } catch (parseError) {
      console.error("Error parsing AI response:", parseError);
      return res.status(500).json({
        success: false,
        message: "Failed to parse AI-generated questions. Please try again.",
      });
    }

    if (!Array.isArray(questions) || questions.length === 0) {
      return res.status(500).json({
        success: false,
        message: "Failed to generate valid questions. Please try again.",
      });
    }

    // Create a temporary quiz session
    const quiz = await Quiz.create({
      title: `${techStack} ${difficulty} Quiz`,
      description: `A ${difficulty.toLowerCase()} level quiz on ${techStack}`,
      techStack,
      difficulty,
      questions,
      duration: numberOfQuestions * 2, // 2 minutes per question
      passingScore: 70,
      createdBy: req.user.id,
      isActive: true,
    });

    // Return quiz without correct answers
    const quizData = quiz.toObject();
    quizData.questions = quizData.questions.map((q) => ({
      question: q.question,
      options: q.options,
      points: q.points,
    }));

    res.status(200).json({
      success: true,
      data: quizData,
    });
  } catch (error) {
    console.error("Error starting quiz:", error);

    // Provide specific error messages
    let errorMessage = "Failed to start quiz";
    if (error.message.includes("GEMINI_API_KEY")) {
      errorMessage = "AI service is not configured. Please contact support.";
    } else if (error.message.includes("API key not valid")) {
      errorMessage =
        "AI service authentication failed. Please contact support.";
    } else if (error.message.includes("quota")) {
      errorMessage = "AI service quota exceeded. Please try again later.";
    } else if (error.message.includes("model")) {
      errorMessage = "AI model error. Please try again.";
    } else if (error.message) {
      errorMessage = error.message;
    }

    res.status(500).json({
      success: false,
      message: errorMessage,
    });
  }
};

// @desc    Submit quiz attempt
// @route   POST /api/quiz/:id/submit
// @access  Private
export const submitQuiz = async (req, res) => {
  try {
    const { answers, startedAt, completedAt } = req.body;

    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: "Quiz not found",
      });
    }

    // Calculate score
    let score = 0;
    let totalPoints = 0;
    const processedAnswers = [];

    quiz.questions.forEach((question, index) => {
      const userAnswer = answers.find((a) => a.questionIndex === index);
      const isCorrect =
        userAnswer && userAnswer.selectedAnswer === question.correctAnswer;

      if (isCorrect) {
        score += question.points;
      }

      totalPoints += question.points;

      processedAnswers.push({
        questionIndex: index,
        selectedAnswer: userAnswer?.selectedAnswer,
        isCorrect,
        timeTaken: userAnswer?.timeTaken || 0,
      });
    });

    const percentage = (score / totalPoints) * 100;
    const passed = percentage >= quiz.passingScore;

    // Create quiz attempt
    const attempt = await QuizAttempt.create({
      user: req.user.id,
      quiz: quiz._id,
      answers: processedAnswers,
      score,
      percentage,
      passed,
      timeSpent: (new Date(completedAt) - new Date(startedAt)) / 1000,
      startedAt,
      completedAt,
    });

    // Update quiz attempts count
    quiz.attempts += 1;
    await quiz.save();

    // Populate attempt with detailed results including feedback
    const populatedAttempt = await QuizAttempt.findById(attempt._id).populate({
      path: "quiz",
      select: "title techStack difficulty questions passingScore",
    });

    // Prepare detailed feedback
    const feedback = {
      score,
      totalPoints,
      percentage,
      passed,
      passingScore: quiz.passingScore,
      timeSpent: Math.round(
        (new Date(completedAt) - new Date(startedAt)) / 1000
      ),
      questionResults: quiz.questions.map((question, index) => {
        const userAnswer = answers.find((a) => a.questionIndex === index);
        const isCorrect =
          userAnswer && userAnswer.selectedAnswer === question.correctAnswer;

        return {
          questionIndex: index,
          question: question.question,
          options: question.options,
          userAnswer: userAnswer?.selectedAnswer,
          correctAnswer: question.correctAnswer,
          isCorrect,
          explanation: question.explanation,
          points: question.points,
          earnedPoints: isCorrect ? question.points : 0,
        };
      }),
      strengths: [],
      improvements: [],
    };

    // Calculate performance insights
    const correctAnswers = feedback.questionResults.filter(
      (q) => q.isCorrect
    ).length;
    const incorrectAnswers = feedback.questionResults.filter(
      (q) => !q.isCorrect
    ).length;

    if (percentage >= 90) {
      feedback.strengths.push("Excellent understanding of the topic!");
      feedback.strengths.push(
        `You answered ${correctAnswers} out of ${quiz.questions.length} questions correctly.`
      );
    } else if (percentage >= 70) {
      feedback.strengths.push("Good performance overall.");
      feedback.improvements.push(
        "Review the topics you missed to strengthen your knowledge."
      );
    } else if (percentage >= 50) {
      feedback.improvements.push("You need more practice with this topic.");
      feedback.improvements.push(
        `Focus on understanding the ${incorrectAnswers} questions you got wrong.`
      );
    } else {
      feedback.improvements.push(
        "Consider reviewing the fundamentals of this topic."
      );
      feedback.improvements.push(
        "Take time to study each concept before retaking the quiz."
      );
    }

    // Add time-based feedback
    const avgTimePerQuestion = feedback.timeSpent / quiz.questions.length;
    if (avgTimePerQuestion < 30) {
      feedback.improvements.push(
        "Try to spend more time on each question to ensure accuracy."
      );
    }

    res.status(201).json({
      success: true,
      data: {
        attempt: populatedAttempt,
        feedback,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get user quiz attempts
// @route   GET /api/quiz/attempts
// @access  Private
export const getUserAttempts = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const attempts = await QuizAttempt.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate("quiz", "title techStack difficulty")
      .exec();

    const count = await QuizAttempt.countDocuments({ user: req.user.id });

    res.status(200).json({
      success: true,
      data: attempts,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get quiz attempt by ID
// @route   GET /api/quiz/attempts/:id
// @access  Private
export const getAttemptById = async (req, res) => {
  try {
    const attempt = await QuizAttempt.findOne({
      _id: req.params.id,
      user: req.user.id,
    }).populate({
      path: "quiz",
      select: "title techStack difficulty questions",
    });

    if (!attempt) {
      return res.status(404).json({
        success: false,
        message: "Attempt not found",
      });
    }

    res.status(200).json({
      success: true,
      data: attempt,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Create quiz
// @route   POST /api/quiz
// @access  Private
export const createQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.create({
      ...req.body,
      createdBy: req.user.id,
    });

    res.status(201).json({
      success: true,
      data: quiz,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Generate quiz questions using AI
// @route   POST /api/quiz/generate
// @access  Private
export const generateQuizQuestions = async (req, res) => {
  try {
    const { techStack, difficulty, numberOfQuestions = 10 } = req.body;

    if (!techStack || !difficulty) {
      return res.status(400).json({
        success: false,
        message: "Technology and difficulty are required",
      });
    }

    const genAI = getGeminiAI();
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `Generate ${numberOfQuestions} multiple-choice quiz questions about ${techStack} at ${difficulty} level.

For each question, provide:
1. The question text
2. Four options (A, B, C, D)
3. The correct answer index (0-3)
4. A brief explanation of why the answer is correct

Format the response as a valid JSON array with this structure:
[
  {
    "question": "Question text here?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswer": 0,
    "explanation": "Explanation here",
    "points": 1
  }
]

Make sure the questions are:
- Clear and unambiguous
- ${
      difficulty === "Beginner"
        ? "Focus on fundamental concepts"
        : difficulty === "Intermediate"
        ? "Include practical scenarios and common patterns"
        : "Cover advanced concepts, edge cases, and optimization"
    }
- Relevant to real-world ${techStack} development
- Educational and informative

Return ONLY the JSON array, no additional text.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Parse the JSON response
    let questions;
    try {
      // Remove any markdown code blocks if present
      const jsonText = text
        .replace(/```json\n?/g, "")
        .replace(/```\n?/g, "")
        .trim();
      questions = JSON.parse(jsonText);
    } catch (parseError) {
      console.error("Error parsing AI response:", parseError);
      return res.status(500).json({
        success: false,
        message: "Failed to parse AI-generated questions. Please try again.",
      });
    }

    // Validate the questions
    if (!Array.isArray(questions) || questions.length === 0) {
      return res.status(500).json({
        success: false,
        message: "Failed to generate valid questions. Please try again.",
      });
    }

    res.status(200).json({
      success: true,
      data: questions,
    });
  } catch (error) {
    console.error("Error generating quiz:", error);

    // Provide specific error messages
    let errorMessage = "Failed to generate quiz questions";
    if (error.message.includes("GEMINI_API_KEY")) {
      errorMessage = "AI service is not configured. Please contact support.";
    } else if (error.message.includes("API key not valid")) {
      errorMessage =
        "AI service authentication failed. Please contact support.";
    } else if (error.message.includes("quota")) {
      errorMessage = "AI service quota exceeded. Please try again later.";
    } else if (error.message.includes("model")) {
      errorMessage = "AI model error. Please try again.";
    } else if (error.message) {
      errorMessage = error.message;
    }

    res.status(500).json({
      success: false,
      message: errorMessage,
    });
  }
};

// @desc    Get quiz statistics
// @route   GET /api/quiz/:id/stats
// @access  Private
export const getQuizStats = async (req, res) => {
  try {
    const stats = await QuizAttempt.aggregate([
      { $match: { quiz: req.params.id } },
      {
        $group: {
          _id: null,
          totalAttempts: { $sum: 1 },
          avgScore: { $avg: "$percentage" },
          passRate: {
            $avg: { $cond: ["$passed", 1, 0] },
          },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: stats[0] || { totalAttempts: 0, avgScore: 0, passRate: 0 },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
