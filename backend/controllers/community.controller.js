import CommunityPost from "../models/Community.model.js";

// @desc    Get all community posts
// @route   GET /api/community
// @access  Public
export const getAllPosts = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      category,
      search,
      sort = "-createdAt",
      resolved,
    } = req.query;

    const query = {};

    // Filter by category
    if (category && category !== "All") {
      query.category = category;
    }

    // Filter by resolved status
    if (resolved !== undefined) {
      query.isResolved = resolved === "true";
    }

    // Search in title and descriptions
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { tags: { $regex: search, $options: "i" } },
      ];
    }

    const skip = (page - 1) * limit;

    const posts = await CommunityPost.find(query)
      .populate("user", "name email")
      .populate("responses.user", "name email")
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await CommunityPost.countDocuments(query);

    res.status(200).json({
      success: true,
      count: posts.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: posts,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching community posts",
      error: error.message,
    });
  }
};

// @desc    Get single community post
// @route   GET /api/community/:id
// @access  Public (with optional auth)
export const getPostById = async (req, res) => {
  try {
    const post = await CommunityPost.findById(req.params.id)
      .populate("user", "name email")
      .populate("responses.user", "name email");

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    // Increment views only once per authenticated user
    const userId = req.user?.id || req.user?._id;

    if (userId) {
      // Check if user has already viewed this post
      const hasViewed = post.viewedBy.some(
        (viewerId) => viewerId.toString() === userId.toString()
      );

      if (!hasViewed) {
        post.viewedBy.push(userId);
        post.views += 1;
        await post.save();
      }
    }
    // For non-authenticated users, we don't count views to avoid inflation

    res.status(200).json({
      success: true,
      data: post,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching post",
      error: error.message,
    });
  }
};

// @desc    Create new community post
// @route   POST /api/community
// @access  Private
export const createPost = async (req, res) => {
  try {
    const { title, description, category, tags } = req.body;

    const post = await CommunityPost.create({
      user: req.user.id,
      title,
      description,
      category,
      tags: tags || [],
    });

    const populatedPost = await CommunityPost.findById(post._id).populate(
      "user",
      "name email"
    );

    res.status(201).json({
      success: true,
      data: populatedPost,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error creating post",
      error: error.message,
    });
  }
};

// @desc    Update community post
// @route   PUT /api/community/:id
// @access  Private (Owner only)
export const updatePost = async (req, res) => {
  try {
    let post = await CommunityPost.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    // Check if user owns the post
    if (post.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this post",
      });
    }

    const { title, description, category, tags, isResolved } = req.body;

    post = await CommunityPost.findByIdAndUpdate(
      req.params.id,
      { title, description, category, tags, isResolved },
      { new: true, runValidators: true }
    ).populate("user", "name email");

    res.status(200).json({
      success: true,
      data: post,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error updating post",
      error: error.message,
    });
  }
};

// @desc    Delete community post
// @route   DELETE /api/community/:id
// @access  Private (Owner only)
export const deletePost = async (req, res) => {
  try {
    const post = await CommunityPost.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    // Check if user owns the post
    if (post.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to delete this post",
      });
    }

    await post.deleteOne();

    res.status(200).json({
      success: true,
      message: "Post deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error deleting post",
      error: error.message,
    });
  }
};

// @desc    Add response to post
// @route   POST /api/community/:id/responses
// @access  Private
export const addResponse = async (req, res) => {
  try {
    const { content } = req.body;

    const post = await CommunityPost.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    const response = {
      user: req.user.id,
      content,
    };

    post.responses.push(response);
    await post.save();

    const updatedPost = await CommunityPost.findById(req.params.id)
      .populate("user", "name email")
      .populate("responses.user", "name email");

    res.status(201).json({
      success: true,
      data: updatedPost,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error adding response",
      error: error.message,
    });
  }
};

// @desc    Update response
// @route   PUT /api/community/:id/responses/:responseId
// @access  Private (Owner only)
export const updateResponse = async (req, res) => {
  try {
    const { content } = req.body;

    const post = await CommunityPost.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    const response = post.responses.id(req.params.responseId);

    if (!response) {
      return res.status(404).json({
        success: false,
        message: "Response not found",
      });
    }

    // Check if user owns the response
    if (response.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this response",
      });
    }

    response.content = content;
    await post.save();

    const updatedPost = await CommunityPost.findById(req.params.id)
      .populate("user", "name email")
      .populate("responses.user", "name email");

    res.status(200).json({
      success: true,
      data: updatedPost,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error updating response",
      error: error.message,
    });
  }
};

// @desc    Delete response
// @route   DELETE /api/community/:id/responses/:responseId
// @access  Private (Owner only)
export const deleteResponse = async (req, res) => {
  try {
    const post = await CommunityPost.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    const response = post.responses.id(req.params.responseId);

    if (!response) {
      return res.status(404).json({
        success: false,
        message: "Response not found",
      });
    }

    // Check if user owns the response
    if (response.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to delete this response",
      });
    }

    response.deleteOne();
    await post.save();

    const updatedPost = await CommunityPost.findById(req.params.id)
      .populate("user", "name email")
      .populate("responses.user", "name email");

    res.status(200).json({
      success: true,
      data: updatedPost,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error deleting response",
      error: error.message,
    });
  }
};

// @desc    Upvote post
// @route   POST /api/community/:id/upvote
// @access  Private
export const upvotePost = async (req, res) => {
  try {
    const post = await CommunityPost.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    const upvoteIndex = post.upvotes.indexOf(req.user.id);

    if (upvoteIndex > -1) {
      // Remove upvote
      post.upvotes.splice(upvoteIndex, 1);
    } else {
      // Add upvote
      post.upvotes.push(req.user.id);
    }

    await post.save();

    res.status(200).json({
      success: true,
      data: {
        upvoteCount: post.upvotes.length,
        hasUpvoted: upvoteIndex === -1,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error upvoting post",
      error: error.message,
    });
  }
};

// @desc    Upvote response
// @route   POST /api/community/:id/responses/:responseId/upvote
// @access  Private
export const upvoteResponse = async (req, res) => {
  try {
    const post = await CommunityPost.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    const response = post.responses.id(req.params.responseId);

    if (!response) {
      return res.status(404).json({
        success: false,
        message: "Response not found",
      });
    }

    const upvoteIndex = response.upvotes.indexOf(req.user.id);

    if (upvoteIndex > -1) {
      // Remove upvote
      response.upvotes.splice(upvoteIndex, 1);
    } else {
      // Add upvote
      response.upvotes.push(req.user.id);
    }

    await post.save();

    res.status(200).json({
      success: true,
      data: {
        upvoteCount: response.upvotes.length,
        hasUpvoted: upvoteIndex === -1,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error upvoting response",
      error: error.message,
    });
  }
};

// @desc    Mark response as accepted
// @route   POST /api/community/:id/responses/:responseId/accept
// @access  Private (Post owner only)
export const acceptResponse = async (req, res) => {
  try {
    const post = await CommunityPost.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    // Check if user owns the post
    if (post.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Only post owner can accept responses",
      });
    }

    const response = post.responses.id(req.params.responseId);

    if (!response) {
      return res.status(404).json({
        success: false,
        message: "Response not found",
      });
    }

    // Toggle accepted status
    response.isAccepted = !response.isAccepted;

    // If accepting, mark post as resolved
    if (response.isAccepted) {
      post.isResolved = true;
    }

    await post.save();

    const updatedPost = await CommunityPost.findById(req.params.id)
      .populate("user", "name email")
      .populate("responses.user", "name email");

    res.status(200).json({
      success: true,
      data: updatedPost,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error accepting response",
      error: error.message,
    });
  }
};

// @desc    Get user's posts
// @route   GET /api/community/my-posts
// @access  Private
export const getMyPosts = async (req, res) => {
  try {
    const posts = await CommunityPost.find({ user: req.user.id })
      .populate("user", "name email")
      .populate("responses.user", "name email")
      .sort("-createdAt");

    res.status(200).json({
      success: true,
      count: posts.length,
      data: posts,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching your posts",
      error: error.message,
    });
  }
};
