import ChatHistory from "../models/ChatHistory.model.js";
import { GoogleGenerativeAI } from "@google/generative-ai";

// Helper function to get Gemini AI instance at runtime
function getGeminiAI() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured");
  }
  return new GoogleGenerativeAI(apiKey);
}

// @desc    Get all chat histories
// @route   GET /api/chat
// @access  Private
export const getChatHistories = async (req, res) => {
  try {
    const { page = 1, limit = 20, archived = false } = req.query;

    const query = { user: req.user.id, isArchived: archived === "true" };

    const chats = await ChatHistory.find(query)
      .sort({ isPinned: -1, lastMessageAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select("title model isPinned lastMessageAt metadata createdAt")
      .exec();

    const count = await ChatHistory.countDocuments(query);

    res.status(200).json({
      success: true,
      data: chats,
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

// @desc    Get chat by ID
// @route   GET /api/chat/:id
// @access  Private
export const getChatById = async (req, res) => {
  try {
    const chat = await ChatHistory.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found",
      });
    }

    res.status(200).json({
      success: true,
      data: chat,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Create new chat
// @route   POST /api/chat
// @access  Private
export const createChat = async (req, res) => {
  try {
    const { model, title } = req.body;

    const chat = await ChatHistory.create({
      user: req.user.id,
      model,
      title: title || "New Chat",
      messages: [],
    });

    res.status(201).json({
      success: true,
      data: chat,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Send message to AI
// @route   POST /api/chat/:id/message
// @access  Private
export const sendMessage = async (req, res) => {
  try {
    const { message } = req.body;

    console.log("📨 Received message request:", {
      chatId: req.params.id,
      messageLength: message?.length,
      userId: req.user.id,
    });

    // Validate message
    if (!message || message.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Message content is required",
      });
    }

    const chat = await ChatHistory.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    console.log("💬 Chat found:", {
      chatId: chat?._id,
      model: chat?.model,
      messageCount: chat?.messages?.length,
    });

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found",
      });
    }

    // Add user message to history
    chat.messages.push({
      role: "user",
      content: message.trim(),
      timestamp: new Date(),
    });

    let aiResponse;
    let tokensUsed = 0;

    try {
      // Get AI response based on model
      if (
        chat.model.startsWith("models/gemini") ||
        chat.model.startsWith("gemini")
      ) {
        console.log("🤖 Calling Gemini with model:", chat.model);
        const genAI = getGeminiAI(); // Get instance at runtime
        const model = genAI.getGenerativeModel({ model: chat.model });

        // Format messages for Gemini (exclude the last user message we just added)
        const conversationHistory = chat.messages
          .slice(0, -1) // Exclude the current message
          .filter((m) => m.role !== "system")
          .map((m) => ({
            role: m.role === "assistant" ? "model" : "user",
            parts: [{ text: m.content }],
          }));

        console.log("📜 Chat history length:", conversationHistory.length);
        console.log("📤 Sending message:", message);

        const geminiChat = model.startChat({
          history: conversationHistory,
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 2048,
          },
        });

        console.log("📤 Sending message to Gemini...");
        const result = await geminiChat.sendMessage(message);
        aiResponse = result.response.text();
        tokensUsed = result.response.usageMetadata?.totalTokenCount || 0;
        console.log(
          "✅ Response received, length:",
          aiResponse?.length,
          "tokens:",
          tokensUsed
        );
      }

      // Validate AI response
      if (!aiResponse || aiResponse.trim() === "") {
        throw new Error("AI returned an empty response. Please try again.");
      }
    } catch (aiError) {
      // Remove the user message if AI response fails
      chat.messages.pop();

      console.error("❌ AI Error:", aiError.message);
      console.error("Stack:", aiError.stack);
      throw aiError;
    }

    // Add AI response to history
    chat.messages.push({
      role: "assistant",
      content: aiResponse,
      timestamp: new Date(),
      tokens: tokensUsed,
    });

    // Update metadata
    chat.metadata.totalTokens += tokensUsed;
    chat.metadata.totalMessages = chat.messages.length;
    chat.lastMessageAt = new Date();

    // Update title if it's the first message
    if (chat.messages.length === 2 && chat.title === "New Chat") {
      chat.title =
        message.substring(0, 50) + (message.length > 50 ? "..." : "");
    }

    await chat.save();

    res.status(200).json({
      success: true,
      data: {
        message: aiResponse,
        chat: chat,
      },
    });
  } catch (error) {
    console.error("Chat error:", error);

    // Don't send another response if one was already sent
    if (res.headersSent) {
      console.error("Headers already sent, cannot send error response");
      return;
    }

    // Provide more specific error messages
    let errorMessage = error.message;
    if (error.message.includes("GEMINI_API_KEY")) {
      errorMessage =
        "Gemini API is not configured. Please check your environment variables.";
    } else if (error.message.includes("API key not valid")) {
      errorMessage = "Invalid Gemini API key. Please check your configuration.";
    } else if (error.message.includes("quota")) {
      errorMessage = "API quota exceeded. Please try again later.";
    }

    res.status(500).json({
      success: false,
      message: errorMessage,
    });
  }
};

// @desc    Update chat
// @route   PUT /api/chat/:id
// @access  Private
export const updateChat = async (req, res) => {
  try {
    const chat = await ChatHistory.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found",
      });
    }

    res.status(200).json({
      success: true,
      data: chat,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Delete chat
// @route   DELETE /api/chat/:id
// @access  Private
export const deleteChat = async (req, res) => {
  try {
    const chat = await ChatHistory.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found",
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

// @desc    Toggle pin chat
// @route   PATCH /api/chat/:id/pin
// @access  Private
export const togglePin = async (req, res) => {
  try {
    const chat = await ChatHistory.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found",
      });
    }

    chat.isPinned = !chat.isPinned;
    await chat.save();

    res.status(200).json({
      success: true,
      data: chat,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Clear chat messages
// @route   DELETE /api/chat/:id/messages
// @access  Private
export const clearMessages = async (req, res) => {
  try {
    const chat = await ChatHistory.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found",
      });
    }

    chat.messages = [];
    chat.metadata.totalTokens = 0;
    chat.metadata.totalMessages = 0;
    await chat.save();

    res.status(200).json({
      success: true,
      data: chat,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
