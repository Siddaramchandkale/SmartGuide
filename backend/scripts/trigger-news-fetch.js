/**
 * Manual trigger for news fetch
 * Run this to immediately fetch the latest news
 */

import dotenv from "dotenv";
import mongoose from "mongoose";
import TechNews from "../models/TechNews.model.js";
import { fetchLatestTechNews } from "../services/news.service.js";

dotenv.config();

// Connect to MongoDB
await mongoose.connect(process.env.MONGODB_URI);

console.log("🚀 Manually triggering news fetch and cleanup...\n");

try {
  // Step 1: Delete articles older than 10 days
  const tenDaysAgo = new Date();
  tenDaysAgo.setDate(tenDaysAgo.getDate() - 10);

  const deleteResult = await TechNews.deleteMany({
    publishedAt: { $lt: tenDaysAgo },
  });

  console.log(
    `🗑️  Deleted ${deleteResult.deletedCount} articles older than 10 days\n`
  );

  // Step 2: Fetch news from APIs
  const newsResult = await fetchLatestTechNews();
  console.log(
    `✅ Fetched ${newsResult.count} articles from ${newsResult.source}\n`
  );

  // Step 3: Save new articles to database
  let savedCount = 0;
  let skippedCount = 0;

  for (const article of newsResult.articles) {
    try {
      // Check if article already exists
      const exists = await TechNews.findOne({ url: article.url });

      if (!exists) {
        await TechNews.create({
          title: article.title,
          description: article.description,
          url: article.url,
          imageUrl: article.imageUrl,
          source: article.source,
          publishedAt: article.publishedAt,
          category: article.category || "Other",
        });
        savedCount++;
        console.log(`✅ Saved: ${article.title.substring(0, 60)}...`);
      } else {
        skippedCount++;
      }
    } catch (err) {
      console.error(`❌ Error saving article: ${article.title}`, err.message);
    }
  }

  console.log(`\n📊 Summary:`);
  console.log(`   - Old articles deleted: ${deleteResult.deletedCount}`);
  console.log(`   - Total fetched: ${newsResult.count}`);
  console.log(`   - New articles saved: ${savedCount}`);
  console.log(`   - Already existing: ${skippedCount}`);
  console.log(`   - Total in database: ${await TechNews.countDocuments()}`);

  // Show latest 5 articles
  console.log(`\n📰 Latest 5 articles in database:`);
  const latest = await TechNews.find().sort({ publishedAt: -1 }).limit(5);
  latest.forEach((article, i) => {
    console.log(
      `   ${
        i + 1
      }. [${article.publishedAt.toLocaleDateString()}] ${article.title.substring(
        0,
        70
      )}...`
    );
  });

  process.exit(0);
} catch (error) {
  console.error("❌ Error:", error.message);
  process.exit(1);
}
