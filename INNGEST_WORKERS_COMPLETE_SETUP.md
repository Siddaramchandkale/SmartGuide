# ✅ Inngest Background Workers - COMPLETE SETUP

## 🎯 Overview

Your SmartGuide platform now has **3 Inngest background workers** configured to update data automatically:

### 1. 📰 Daily Tech News (6 AM UTC / 11:30 AM IST)

- **Function ID**: `fetch-daily-tech-news`
- **Schedule**: Every day at 6:00 AM UTC
- **What it does**:
  - Deletes articles older than 10 days
  - Fetches latest tech news from Dev.to and Hacker News APIs
  - Saves new articles to MongoDB
  - Sends notification to all users

### 2. 💼 Daily Job Listings (7 AM UTC / 12:30 PM IST)

- **Function ID**: `fetch-daily-job-listings`
- **Schedule**: Every day at 7:00 AM UTC
- **What it does**:
  - Fetches 20 real job listings from Remotive and Arbeitnow APIs
  - Only jobs posted TODAY (within last 24 hours)
  - Extracts salary data
  - Categorizes by tech stack
  - Sends notification to all users

### 3. 📊 Weekly Salary Trends (Sunday 3 AM UTC / 8:30 AM IST)

- **Function ID**: `update-weekly-salary-trends`
- **Schedule**: Every Sunday at 3:00 AM UTC
- **What it does**:
  - Generates salary data for all tech categories
  - Creates records for all experience levels (Entry, Junior, Mid, Senior, Lead, Principal)
  - Updates salary history for the current week
  - Sends notification to all users

---

## ✅ Current Configuration Status

### Backend Setup:

- ✅ Inngest SDK installed (`inngest` package)
- ✅ Event Key configured: `W_p4Gld1nhauu4yvs3JJ...`
- ✅ Signing Key configured: `signkey-prod-3dab2dcc6872d216...`
- ✅ Inngest client initialized (`config/inngest.js`)
- ✅ 3 functions created (`inngest/functions.js`)
- ✅ Functions registered (`inngest/serve.js`)
- ✅ Endpoint exposed at `/api/inngest` (`server.js`)

### Files Modified:

```
backend/
├── config/
│   └── inngest.js ✅ (Inngest client with keys)
├── inngest/
│   ├── functions.js ✅ (3 background workers)
│   └── serve.js ✅ (Serve handler)
├── server.js ✅ (Endpoint registered)
└── .env ✅ (Keys added)
```

---

## 🚀 How to Activate (Choose One)

### Option A: Local Testing with Inngest Dev Server

**Step 1:** Install Inngest CLI

```bash
npm install -g inngest-cli
```

**Step 2:** Start your backend

```bash
cd backend
npm run dev
```

**Step 3:** Start Inngest Dev Server (new terminal)

```bash
npx inngest-cli dev
```

**Step 4:** Open dashboard

- Visit: http://localhost:8288
- You'll see all 3 functions listed
- Click "Trigger" to test them manually

**Pros:**

- ✅ Test locally without deployment
- ✅ See real-time logs and execution
- ✅ Instant feedback

**Cons:**

- ❌ Must keep terminals open
- ❌ Won't run when computer is off

---

### Option B: Deploy to Production (Recommended)

Deploy your backend to a free hosting service so Inngest Cloud can trigger functions automatically.

#### 🔴 Railway (Easiest - Recommended)

**1. Sign up:**

- Go to https://railway.app/
- Sign in with GitHub

**2. Deploy:**

- Click "New Project"
- Select "Deploy from GitHub repo"
- Choose your SmartGuide repository
- Railway auto-detects Node.js

**3. Add Environment Variables:**
Click "Variables" and add all from your `.env`:

```env
MONGODB_URI=mongodb+srv://siddaramchandkale_db_user:...
JWT_SECRET=codersofthesjbit
JWT_EXPIRE=7d
GEMINI_API_KEY=AIzaSyBLhnbfPbS55Oh9gj-9-EOiygn4N_yB8f4
NEWS_API_KEY=9e67f396e5374568b6fec1a756553e73
INNGEST_EVENT_KEY=W_p4Gld1nhauu4yvs3JJo5_13sqBlB-EQXdAOEhvtQKFB1rWV9a2MLCJ0qCaRU9_OghYSTjw4h3YkMWQn3wt5g
INNGEST_SIGNING_KEY=signkey-prod-3dab2dcc6872d216a319cfe105228601a4596f8363e048dbe9d2b837be3f928a
CLIENT_URL=https://your-frontend-url.vercel.app
PORT=5000
NODE_ENV=production
```

**4. Get your URL:**

- Railway generates: `https://smartguide-production.up.railway.app`
- Copy this URL

**5. Sync with Inngest:**

- Go to https://app.inngest.com/
- Navigate to your app
- Click "Apps" → "Manage" → "Sync"
- Enter: `https://smartguide-production.up.railway.app/api/inngest`
- Click "Sync"

**6. Verify Functions:**
You should see:

- ✅ fetch-daily-tech-news
- ✅ fetch-daily-job-listings
- ✅ update-weekly-salary-trends

---

#### 🟢 Render (Alternative)

**1. Sign up:**

- Go to https://render.com/
- Sign in with GitHub

**2. Create Web Service:**

- Click "New +" → "Web Service"
- Connect GitHub repo
- Name: `smartguide-backend`

**3. Configure:**

```
Build Command: cd backend && npm install
Start Command: cd backend && npm start
```

**4. Add Environment Variables:**
Same as Railway (see above)

**5. Sync with Inngest:**

- Get Render URL: `https://smartguide-backend.onrender.com`
- Sync: `https://smartguide-backend.onrender.com/api/inngest`

---

#### 🔵 Vercel (For Node.js)

**1. Install Vercel CLI:**

```bash
npm install -g vercel
```

**2. Deploy:**

```bash
cd backend
vercel
```

**3. Add Environment Variables:**

```bash
vercel env add INNGEST_EVENT_KEY
vercel env add INNGEST_SIGNING_KEY
# ... add all others
```

**4. Sync with Inngest:**
Use your Vercel URL

---

## 🧪 Testing the Setup

### Test 1: Check if Backend is Running

```bash
curl http://localhost:5000/api/inngest
```

Should return Inngest SDK information.

### Test 2: Manually Trigger News Fetch

```bash
cd backend
npm run fetch-news-now
```

Check MongoDB for new articles in `technews` collection.

### Test 3: Manually Trigger Job Fetch

```bash
cd backend
npm run fetch-real-jobs
```

Check MongoDB for new jobs in `jobsalaries` collection.

### Test 4: Manually Trigger Salary Update

```bash
cd backend
npm run update-salary
```

Check MongoDB for new records in `salaryhistories` collection for current week.

---

## 📊 Monitoring & Verification

### In Inngest Dashboard (https://app.inngest.com/):

**1. Functions Tab:**

- See all 3 functions listed
- Check last run time
- View success/failure status

**2. Runs Tab:**

- See execution history
- View logs for each run
- Check duration and errors

**3. Events Tab:**

- See cron trigger events
- Verify schedule is correct

### In Your MongoDB:

**1. Check Tech News:**

```javascript
db.technews.find().sort({ publishedAt: -1 }).limit(10);
// Should have articles from today/yesterday
```

**2. Check Job Salaries:**

```javascript
db.jobsalaries.find().sort({ fetchedAt: -1 }).limit(10);
// Should have jobs posted today
```

**3. Check Salary History:**

```javascript
db.salaryhistories
  .find({
    weekNumber: 48,
    year: 2025,
  })
  .count();
// Should return 60 (10 categories × 6 experience levels)
```

**4. Check Notifications:**

```javascript
db.notifications.find().sort({ createdAt: -1 }).limit(5);
// Should see notifications about updates
```

---

## 🔔 User Notifications

After each background worker runs, users automatically receive notifications:

### Tech News Updated:

```
Title: "Daily Tech News Updated"
Message: "21 new tech articles available to read"
Link: /tech-news
```

### Job Salaries Updated:

```
Title: "New Job Salaries Updated"
Message: "15 new job listings with salary data added"
Link: /job-market
```

### Salary Trends Updated:

```
Title: "Weekly Salary Trends Updated"
Message: "New salary data for Week 48, 2025 is now available"
Link: /job-market
```

---

## ⏰ Schedule Summary

| Time (UTC)     | Time (IST)     | Function      | What Updates                              |
| -------------- | -------------- | ------------- | ----------------------------------------- |
| 6:00 AM        | 11:30 AM       | Tech News     | Latest articles from Dev.to & Hacker News |
| 7:00 AM        | 12:30 PM       | Job Listings  | 20 new jobs from Remotive & Arbeitnow     |
| 3:00 AM Sunday | 8:30 AM Sunday | Salary Trends | Weekly salary data for all categories     |

---

## 🆚 Inngest vs Local Scheduler

| Feature                     | Local Scheduler (node-cron) | Inngest Cloud        |
| --------------------------- | --------------------------- | -------------------- |
| **Requires server running** | ✅ YES                      | ❌ NO                |
| **Runs when server off**    | ❌ NO                       | ✅ YES               |
| **Automatic retries**       | ❌ NO                       | ✅ YES (3x)          |
| **Visual dashboard**        | ❌ NO                       | ✅ YES               |
| **Execution logs**          | Console only                | Full history         |
| **Email alerts on failure** | ❌ NO                       | ✅ YES               |
| **Rate limiting**           | Manual                      | Built-in             |
| **Cost**                    | FREE                        | FREE (1M runs/month) |

**Current Setup:** You have BOTH!

- Local scheduler runs when server is on
- Inngest runs when you deploy (even if server off)

---

## 🎯 Next Steps

1. ✅ **Backend configured** - All 3 functions ready
2. ✅ **Keys added** - Inngest credentials in `.env`
3. ✅ **Endpoint exposed** - `/api/inngest` working
4. 🔄 **Deploy to Railway/Render** - Make it accessible 24/7
5. 🔄 **Sync with Inngest** - Register functions in cloud
6. ✅ **Test manually** - Use npm scripts to verify
7. ✅ **Monitor dashboard** - Check Inngest for automatic runs

---

## 💡 Quick Commands

```bash
# Start backend locally
cd backend
npm run dev

# Manually trigger updates (for testing)
npm run fetch-news-now      # Fetch latest tech news
npm run fetch-real-jobs      # Fetch today's job listings
npm run update-salary        # Update current week salary trends

# Start Inngest Dev Server (local testing)
npx inngest-cli dev

# Deploy to Railway
# Use Railway dashboard: https://railway.app/

# Check Inngest Dashboard
# Visit: https://app.inngest.com/
```

---

## 🐛 Troubleshooting

### Functions not showing in Inngest Dashboard?

- ✅ Verify backend is deployed and accessible
- ✅ Check `/api/inngest` endpoint returns valid response
- ✅ Re-sync functions in Inngest dashboard
- ✅ Verify INNGEST_EVENT_KEY and INNGEST_SIGNING_KEY are correct

### Functions failing?

- ✅ Check MongoDB connection string is correct
- ✅ Verify all API keys are set (GEMINI_API_KEY, NEWS_API_KEY)
- ✅ Check Inngest "Runs" tab for error messages
- ✅ Ensure external APIs (Dev.to, Remotive) are accessible

### No notifications appearing?

- ✅ Verify user is logged in
- ✅ Check `notifications` collection in MongoDB
- ✅ Ensure `createNotificationForAllUsers` function is being called
- ✅ Check browser console for errors

---

## 📝 Summary

✅ **3 Inngest background workers configured**
✅ **Automatic daily updates for news and jobs**
✅ **Weekly salary trend updates every Sunday**
✅ **Notifications sent to all users**
✅ **Local testing available with Inngest Dev Server**
✅ **Production-ready for deployment to Railway/Render**

**Your data will update automatically when you deploy!** 🎉

---

Need help? Check:

- Inngest Docs: https://www.inngest.com/docs
- Railway Docs: https://docs.railway.app/
- Render Docs: https://render.com/docs
