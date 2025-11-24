import TechNews from "../models/TechNews.model.js";
import axios from "axios";
import {
  fetchLatestTechNews,
  fetchNewsByCategory,
  searchNews,
} from "../services/news.service.js";

// @desc    Get all tech news
// @route   GET /api/news
// @access  Public
export const getAllNews = async (req, res) => {
  try {
    const { category, page = 1, limit = 10, search } = req.query;

    const query = {};
    if (category) query.category = category;
    if (search) {
      query.$text = { $search: search };
    }

    const news = await TechNews.find(query)
      .sort({ publishedAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const count = await TechNews.countDocuments(query);

    res.status(200).json({
      success: true,
      data: news,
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

// @desc    Fetch and store latest news
// @route   POST /api/news/fetch
// @access  Private/Admin
export const fetchLatestNews = async (req, res) => {
  try {
    // Get today's date and yesterday's date for filtering
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const fromDate = yesterday.toISOString().split("T")[0];

    const response = await axios.get("https://newsapi.org/v2/everything", {
      params: {
        q: "technology OR artificial intelligence OR machine learning OR software development OR programming OR web development OR cybersecurity OR cloud computing OR blockchain OR data science",
        language: "en",
        sortBy: "publishedAt",
        from: fromDate, // Only get articles from last 24 hours
        pageSize: 100,
        domains:
          "techcrunch.com,theverge.com,wired.com,arstechnica.com,thenextweb.com,venturebeat.com,zdnet.com,cnet.com,engadget.com,thehackernews.com,hackernoon.com,dev.to", // Only tech sources
        apiKey: process.env.NEWS_API_KEY,
      },
    });

    const articles = response.data.articles;
    const savedArticles = [];

    for (const article of articles) {
      // Skip articles without proper content
      if (
        !article.title ||
        !article.description ||
        article.title === "[Removed]"
      ) {
        continue;
      }

      const exists = await TechNews.findOne({ url: article.url });

      if (!exists) {
        const news = await TechNews.create({
          title: article.title,
          description: article.description,
          content: article.content,
          url: article.url,
          imageUrl: article.urlToImage,
          source: article.source,
          author: article.author,
          publishedAt: article.publishedAt,
          category: categorizeNews(article.title + " " + article.description),
        });
        savedArticles.push(news);
      }
    }

    res.status(200).json({
      success: true,
      message: `Fetched and saved ${savedArticles.length} new articles from the last 24 hours`,
      data: savedArticles,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Save news article
// @route   POST /api/news/:id/save
// @access  Private
export const saveNews = async (req, res) => {
  try {
    const news = await TechNews.findById(req.params.id);

    if (!news) {
      return res.status(404).json({
        success: false,
        message: "News article not found",
      });
    }

    if (news.savedBy.includes(req.user.id)) {
      // Unsave
      news.savedBy = news.savedBy.filter((id) => id.toString() !== req.user.id);
    } else {
      // Save
      news.savedBy.push(req.user.id);
    }

    await news.save();

    res.status(200).json({
      success: true,
      data: news,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get saved news
// @route   GET /api/news/saved
// @access  Private
export const getSavedNews = async (req, res) => {
  try {
    const news = await TechNews.find({ savedBy: req.user.id }).sort({
      publishedAt: -1,
    });

    res.status(200).json({
      success: true,
      data: news,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Helper function to categorize news
const categorizeNews = (text) => {
  const lowerText = text.toLowerCase();

  if (
    lowerText.includes("ai") ||
    lowerText.includes("artificial intelligence") ||
    lowerText.includes("machine learning")
  ) {
    return "AI";
  } else if (
    lowerText.includes("web") ||
    lowerText.includes("javascript") ||
    lowerText.includes("react")
  ) {
    return "Web Development";
  } else if (
    lowerText.includes("mobile") ||
    lowerText.includes("ios") ||
    lowerText.includes("android")
  ) {
    return "Mobile";
  } else if (
    lowerText.includes("cloud") ||
    lowerText.includes("aws") ||
    lowerText.includes("azure")
  ) {
    return "Cloud";
  } else if (
    lowerText.includes("devops") ||
    lowerText.includes("docker") ||
    lowerText.includes("kubernetes")
  ) {
    return "DevOps";
  } else if (
    lowerText.includes("security") ||
    lowerText.includes("cybersecurity")
  ) {
    return "Cybersecurity";
  } else if (lowerText.includes("data") || lowerText.includes("analytics")) {
    return "Data Science";
  }

  return "Other";
};

// @desc    Fetch and save latest tech news from real APIs
// @route   POST /api/news/fetch-latest
// @access  Admin
export const fetchAndSaveLatestNews = async (req, res) => {
  try {
    console.log("🔄 Fetching latest tech news from real APIs...");

    const newsResult = await fetchLatestTechNews();

    if (!newsResult.success || newsResult.articles.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No news articles found",
      });
    }

    // Save articles to database
    let savedCount = 0;
    let skippedCount = 0;

    for (const article of newsResult.articles) {
      try {
        // Check if article already exists
        const existingArticle = await TechNews.findOne({ url: article.url });

        if (!existingArticle) {
          await TechNews.create({
            title: article.title,
            description: article.description,
            url: article.url,
            imageUrl: article.imageUrl,
            source: article.source,
            publishedAt: article.publishedAt,
            category: article.category || "Technology",
          });
          savedCount++;
        } else {
          skippedCount++;
        }
      } catch (err) {
        console.error(`Error saving article: ${article.title}`, err.message);
      }
    }

    console.log(
      `✅ Saved ${savedCount} new articles, skipped ${skippedCount} duplicates`
    );

    res.status(200).json({
      success: true,
      message: `Fetched and saved ${savedCount} new tech news articles`,
      data: {
        total: newsResult.count,
        saved: savedCount,
        skipped: skippedCount,
        source: newsResult.source,
      },
    });
  } catch (error) {
    console.error("Error fetching latest news:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching latest news",
      error: error.message,
    });
  }
};
