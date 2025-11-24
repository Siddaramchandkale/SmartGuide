/**
 * Real Tech News Service
 * Fetches latest tech news from NewsAPI and other sources
 */

import axios from "axios";

const NEWS_API_BASE = "https://newsapi.org/v2";

// Helper to get API key at runtime
function getNewsApiKey() {
  return process.env.NEWS_API_KEY;
}

/**
 * Fetch latest tech news from NewsAPI
 * Sources: TechCrunch, Wired, The Verge, Ars Technica, etc.
 * Only fetches articles from the last 24 hours (current day)
 */
export async function fetchLatestTechNews() {
  console.log(
    "📰 Fetching REAL tech news from FREE sources (last 24 hours only)..."
  );

  // IMPORTANT: NewsAPI free tier DOES NOT allow filtering by date
  // It only returns articles from the past 30 days, NOT current day
  // So we use FREE alternatives: Dev.to, Hacker News, etc.

  console.log("💡 Using Dev.to, Hacker News, and other FREE sources...");
  return await fetchNewsFromFreeSource();

  // Old NewsAPI code (kept for reference, but free tier doesn't work for daily updates)
  /* 
  const NEWS_API_KEY = getNewsApiKey();

  try {
    if (!NEWS_API_KEY || NEWS_API_KEY === "your_news_api_key") {
      console.log("⚠️  No NewsAPI key found. Using free alternative...");
      return await fetchNewsFromFreeSource();
    }

    // Calculate date range - only fetch from last 24 hours
    const now = new Date();
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);

    const fromDate = yesterday.toISOString();
    const toDate = now.toISOString();

    // Fetch from NewsAPI (100 requests/day free tier)
    const response = await axios.get(`${NEWS_API_BASE}/everything`, {
      params: {
        q: "technology OR AI OR software OR programming OR cybersecurity OR cloud OR blockchain OR data science",
        language: "en",
        sortBy: "publishedAt",
        from: fromDate,
        to: toDate,
        pageSize: 30,
        domains:
          "techcrunch.com,theverge.com,wired.com,arstechnica.com,thenextweb.com,venturebeat.com,zdnet.com,cnet.com,engadget.com",
      },
      headers: {
        "X-Api-Key": NEWS_API_KEY,
      },
      timeout: 10000,
    });

    if (response.data && response.data.articles) {
      // Filter out articles older than 24 hours and invalid articles
      const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

      const articles = response.data.articles
        .filter((article) => {
          if (!article.title || !article.url || article.title === "[Removed]") {
            return false;
          }
          const publishedDate = new Date(article.publishedAt);
          return publishedDate >= oneDayAgo; // Only articles from last 24 hours
        })
        .map((article) => ({
          title: article.title,
          description:
            article.description || article.content?.substring(0, 200),
          url: article.url,
          imageUrl: article.urlToImage,
          source: article.source.name,
          publishedAt: new Date(article.publishedAt),
          category: categorizeArticle(
            article.title,
            article.description || article.content?.substring(0, 200)
          ),
        }));

      console.log(
        `✅ Fetched ${articles.length} tech news articles from last 24 hours`
      );
      return {
        success: true,
        count: articles.length,
        articles,
        source: "NewsAPI",
      };
    }

    return { success: false, articles: [], count: 0 };
  } catch (error) {
    console.error("❌ NewsAPI error:", error.message);

    // Fallback to free source
    if (error.response?.status === 429) {
      console.log("⚠️  NewsAPI rate limit reached. Using free alternative...");
    }
    return await fetchNewsFromFreeSource();
  }
  */
}

/**
 * Categorize article based on title and description
 */
function categorizeArticle(title, description, tags = []) {
  const text = (title + " " + description).toLowerCase();
  const tagText = Array.isArray(tags) ? tags.join(" ").toLowerCase() : "";
  const combined = text + " " + tagText;

  // AI & Machine Learning - Check first for specific keywords
  if (
    combined.match(/\bai\b/) ||
    combined.includes("artificial intelligence") ||
    combined.includes("machine learning") ||
    combined.includes("deep learning") ||
    combined.includes("neural network") ||
    combined.includes("llm") ||
    combined.includes("gpt") ||
    combined.includes("chatbot") ||
    combined.includes("gemini") ||
    combined.includes("openai") ||
    combined.includes("tensorflow") ||
    combined.includes("pytorch")
  ) {
    return "AI & ML";
  }

  // Blockchain & Crypto
  if (
    combined.includes("blockchain") ||
    combined.includes("crypto") ||
    combined.includes("bitcoin") ||
    combined.includes("ethereum") ||
    combined.includes("nft") ||
    combined.includes("web3") ||
    combined.includes("defi") ||
    combined.includes("smart contract") ||
    combined.includes("cryptocurrency") ||
    combined.includes("solidity") ||
    combined.includes("dao")
  ) {
    return "Blockchain";
  }

  // Mobile Development
  if (
    combined.includes("mobile") ||
    combined.includes("ios") ||
    combined.includes("android") ||
    combined.includes("react native") ||
    combined.includes("flutter") ||
    combined.includes("swift") ||
    combined.includes("kotlin") ||
    combined.includes("app store") ||
    combined.includes("play store") ||
    combined.includes("mobile app") ||
    combined.includes("iphone") ||
    combined.includes("xcode")
  ) {
    return "Mobile Development";
  }

  // Cloud & DevOps - Combined category
  if (
    combined.includes("cloud") ||
    combined.includes("aws") ||
    combined.includes("azure") ||
    combined.includes("gcp") ||
    combined.includes("google cloud") ||
    combined.includes("serverless") ||
    combined.includes("lambda") ||
    combined.includes("s3") ||
    combined.includes("devops") ||
    combined.includes("docker") ||
    combined.includes("kubernetes") ||
    combined.includes("k8s") ||
    combined.includes("ci/cd") ||
    combined.includes("jenkins") ||
    combined.includes("gitlab") ||
    combined.includes("terraform") ||
    combined.includes("ansible") ||
    combined.includes("deployment") ||
    combined.includes("infrastructure")
  ) {
    return "Cloud & DevOps";
  }

  // Cybersecurity
  if (
    combined.includes("security") ||
    combined.includes("cybersecurity") ||
    combined.includes("vulnerability") ||
    combined.includes("hack") ||
    combined.includes("breach") ||
    combined.includes("encryption") ||
    combined.includes("malware") ||
    combined.includes("ransomware") ||
    combined.includes("authentication") ||
    combined.includes("zero-day")
  ) {
    return "Cybersecurity";
  }

  // Data Science
  if (
    combined.includes("data science") ||
    combined.includes("big data") ||
    combined.includes("analytics") ||
    combined.includes("data analysis") ||
    combined.includes("pandas") ||
    combined.includes("numpy") ||
    combined.includes("jupyter") ||
    combined.includes("visualization") ||
    combined.includes("business intelligence")
  ) {
    return "Data Science";
  }

  // Programming (general programming languages and concepts)
  if (
    combined.includes("python") ||
    combined.includes("java") ||
    combined.includes("c++") ||
    combined.includes("rust") ||
    combined.includes("golang") ||
    combined.includes("programming language") ||
    combined.includes("compiler") ||
    combined.includes("algorithm") ||
    combined.includes("data structure") ||
    combined.includes("coding") ||
    combined.includes("software development") ||
    combined.includes("software engineering") ||
    combined.includes("clean code") ||
    combined.includes("design pattern")
  ) {
    return "Programming";
  }

  // Web Development - More comprehensive
  if (
    combined.includes("react") ||
    combined.includes("vue") ||
    combined.includes("angular") ||
    combined.includes("javascript") ||
    combined.includes("typescript") ||
    combined.includes("node.js") ||
    combined.includes("nodejs") ||
    combined.includes("frontend") ||
    combined.includes("backend") ||
    combined.includes("full stack") ||
    combined.includes("fullstack") ||
    combined.includes("web app") ||
    combined.includes("web development") ||
    combined.includes("html") ||
    combined.includes("css") ||
    combined.includes("api") ||
    combined.includes("rest") ||
    combined.includes("graphql") ||
    combined.includes("next.js") ||
    combined.includes("express") ||
    combined.includes("django") ||
    combined.includes("flask") ||
    combined.includes("laravel") ||
    combined.includes("php") ||
    combined.includes("ruby on rails") ||
    combined.includes("database") ||
    combined.includes("sql") ||
    combined.includes("mongodb") ||
    combined.includes("postgresql")
  ) {
    return "Web Development";
  }

  return "Other";
}

/**
 * Fetch news from free sources (no API key needed)
 * Using Dev.to API and Hacker News API
 */
async function fetchNewsFromFreeSource() {
  console.log(
    "📰 Fetching tech news from FREE sources (Dev.to, Hacker News) - last 24 hours only..."
  );

  try {
    const articles = [];
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

    // Fetch from Dev.to (completely free, no key needed)
    try {
      const devToResponse = await axios.get("https://dev.to/api/articles", {
        params: {
          per_page: 20,
          top: 1, // Last 1 day (24 hours)
        },
        timeout: 5000,
      });

      if (devToResponse.data) {
        const devToArticles = devToResponse.data
          .filter((article) => {
            const publishedDate = new Date(article.published_at);
            return publishedDate >= oneDayAgo; // Only last 24 hours
          })
          .slice(0, 10)
          .map((article) => ({
            title: article.title,
            description: article.description || article.title,
            url: article.url,
            imageUrl: article.cover_image || article.social_image,
            source: "Dev.to",
            publishedAt: new Date(article.published_at),
            category: categorizeArticle(
              article.title,
              article.description || "",
              article.tags || []
            ),
            readingTime: article.reading_time_minutes,
          }));
        articles.push(...devToArticles);
      }
    } catch (devError) {
      console.error("⚠️  Dev.to error:", devError.message);
    }

    // Fetch from Hacker News (completely free)
    try {
      const hnTopStoriesResponse = await axios.get(
        "https://hacker-news.firebaseio.com/v0/topstories.json",
        { timeout: 5000 }
      );

      if (hnTopStoriesResponse.data) {
        const topStoryIds = hnTopStoriesResponse.data.slice(0, 20);

        const storyPromises = topStoryIds.map((id) =>
          axios
            .get(`https://hacker-news.firebaseio.com/v0/item/${id}.json`, {
              timeout: 3000,
            })
            .catch(() => null)
        );

        const stories = await Promise.all(storyPromises);

        const hnArticles = stories
          .filter((story) => {
            if (!story || !story.data || !story.data.url) return false;
            const publishedDate = new Date(story.data.time * 1000);
            return publishedDate >= oneDayAgo; // Only last 24 hours
          })
          .map((story) => ({
            title: story.data.title,
            description: story.data.title,
            url: story.data.url,
            imageUrl: null,
            source: "Hacker News",
            publishedAt: new Date(story.data.time * 1000),
            category: categorizeArticle(story.data.title, ""),
            score: story.data.score,
          }));

        articles.push(...hnArticles);
      }
    } catch (hnError) {
      console.error("⚠️  Hacker News error:", hnError.message);
    }

    console.log(
      `✅ Fetched ${articles.length} tech news from last 24 hours (free sources)`
    );

    return {
      success: true,
      count: articles.length,
      articles,
      source: "Free APIs (Dev.to, Hacker News)",
    };
  } catch (error) {
    console.error("❌ Free news sources error:", error.message);
    return {
      success: false,
      count: 0,
      articles: [],
      error: error.message,
    };
  }
}

/**
 * Fetch news by category
 */
export async function fetchNewsByCategory(category = "technology") {
  console.log(`📰 Fetching ${category} news...`);

  if (!NEWS_API_KEY || NEWS_API_KEY === "your_news_api_key") {
    return await fetchNewsFromFreeSource();
  }

  try {
    const response = await axios.get(`${NEWS_API_BASE}/top-headlines`, {
      params: {
        category: category.toLowerCase(),
        language: "en",
        pageSize: 20,
      },
      headers: {
        "X-Api-Key": NEWS_API_KEY,
      },
      timeout: 10000,
    });

    if (response.data && response.data.articles) {
      const articles = response.data.articles.map((article) => ({
        title: article.title,
        description: article.description,
        url: article.url,
        imageUrl: article.urlToImage,
        source: article.source.name,
        publishedAt: new Date(article.publishedAt),
        category: category,
      }));

      return {
        success: true,
        count: articles.length,
        articles,
      };
    }

    return { success: false, articles: [], count: 0 };
  } catch (error) {
    console.error("❌ NewsAPI category error:", error.message);
    return await fetchNewsFromFreeSource();
  }
}

/**
 * Search news by keyword
 */
export async function searchNews(keyword) {
  console.log(`🔍 Searching news for: ${keyword}`);

  if (!NEWS_API_KEY || NEWS_API_KEY === "your_news_api_key") {
    // Search Dev.to by tag
    try {
      const response = await axios.get("https://dev.to/api/articles", {
        params: {
          tag: keyword.toLowerCase(),
          per_page: 15,
        },
        timeout: 5000,
      });

      const articles = response.data.map((article) => ({
        title: article.title,
        description: article.description,
        url: article.url,
        imageUrl: article.cover_image,
        source: "Dev.to",
        publishedAt: new Date(article.published_at),
        category: keyword,
      }));

      return {
        success: true,
        count: articles.length,
        articles,
      };
    } catch (error) {
      console.error("❌ Dev.to search error:", error.message);
      return { success: false, articles: [], count: 0 };
    }
  }

  try {
    const response = await axios.get(`${NEWS_API_BASE}/everything`, {
      params: {
        q: keyword,
        language: "en",
        sortBy: "publishedAt",
        pageSize: 20,
      },
      headers: {
        "X-Api-Key": NEWS_API_KEY,
      },
      timeout: 10000,
    });

    if (response.data && response.data.articles) {
      const articles = response.data.articles.map((article) => ({
        title: article.title,
        description: article.description,
        url: article.url,
        imageUrl: article.urlToImage,
        source: article.source.name,
        publishedAt: new Date(article.publishedAt),
        category: keyword,
      }));

      return {
        success: true,
        count: articles.length,
        articles,
      };
    }

    return { success: false, articles: [], count: 0 };
  } catch (error) {
    console.error("❌ NewsAPI search error:", error.message);
    return { success: false, articles: [], count: 0 };
  }
}
