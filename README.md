# 🚀 SmartGuide - MERN Stack

A comprehensive SmartGuide platform for students and professionals with features including tech news, job market insights, quiz system, resume builder, notes, and AI chat.

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Prerequisites](#-prerequisites)
- [Installation](#-installation)
- [Configuration](#-configuration)
- [Running the Application](#-running-the-application)
- [API Documentation](#-api-documentation)
- [Database Models](#-database-models)
- [Deployment](#-deployment)
- [Contributing](#-contributing)

## ✨ Features

### 1. **Landing Page**

- Modern, responsive design with animations
- Feature showcase and statistics
- Call-to-action sections
- Mobile-friendly navigation

### 2. **Authentication System**

- Secure user registration and login
- JWT-based authentication
- Password encryption with bcrypt
- Protected routes and middleware

### 3. **Daily Tech News**

- Aggregated tech news from multiple sources
- Category-based filtering (AI, Web Dev, Mobile, Cloud, etc.)
- Save favorite articles
- Search functionality
- Automatic news fetching and categorization

### 4. **Industrial Insights Dashboard**

- Real-time job market salary data
- Salary statistics by role and experience level
- Tech stack-based salary analysis
- Trending job roles
- **Weekly automatic updates via Inngest**
- Interactive charts and visualizations

### 5. **Online Quiz System**

- Tech stack-specific quizzes (JavaScript, React, Python, etc.)
- Multiple difficulty levels
- Real-time scoring and feedback
- Attempt history and analytics
- Performance tracking
- Time-limited quizzes

### 6. **Resume and Cover Letter Builder**

- Professional templates
- AI-powered content generation
- Multiple sections (Experience, Education, Skills, etc.)
- Cover letter generation with job-specific customization
- Export functionality
- Version control

### 7. **Smart Notes System**

- Rich text editor
- Task management integration
- Categories and tags
- Pin important notes
- Archive functionality
- Search and filter
- Shared notes with permissions

### 8. **AI Chat Assistant**

- Multiple AI model support:
  - GPT-3.5 Turbo
  - GPT-4
  - Claude 3 Sonnet
  - Claude 3 Opus
- Chat history saved to database
- Conversation management
- Token usage tracking
- Pin important chats
- Context-aware responses

## 🛠 Tech Stack

### Frontend

- **React.js** - UI library
- **Vite** - Build tool and dev server
- **Redux Toolkit** - State management
- **React Router** - Navigation
- **Tailwind CSS** - Styling
- **Framer Motion** - Animations
- **Lucide React** - Icons
- **Axios** - HTTP client
- **React Hook Form** - Form handling
- **Recharts** - Data visualization

### Backend

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **Bcrypt.js** - Password hashing
- **Express Validator** - Input validation
- **Helmet** - Security headers
- **Morgan** - Logging
- **Compression** - Response compression
- **Express Rate Limit** - API rate limiting

### AI & Scheduling

- **Google Gemini API** - Generative AI models
- **Inngest** - Scheduled jobs and workflows
- **Node Cron** - Scheduling

### APIs & Services

- **News API** - Tech news aggregation
- **Job Market APIs** - Salary data
- **Multer** - File uploads

## 📁 Project Structure

```
SmartGuide/
├── backend/
│   ├── config/
│   │   ├── database.js
│   │   └── inngest.js
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── news.controller.js
│   │   ├── job.controller.js
│   │   ├── quiz.controller.js
│   │   ├── resume.controller.js
│   │   ├── note.controller.js
│   │   ├── chat.controller.js
│   │   └── user.controller.js
│   ├── models/
│   │   ├── User.model.js
│   │   ├── TechNews.model.js
│   │   ├── JobSalary.model.js
│   │   ├── Quiz.model.js
│   │   ├── Resume.model.js
│   │   ├── Note.model.js
│   │   └── ChatHistory.model.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── news.routes.js
│   │   ├── job.routes.js
│   │   ├── quiz.routes.js
│   │   ├── resume.routes.js
│   │   ├── notes.routes.js
│   │   ├── chat.routes.js
│   │   └── user.routes.js
│   ├── middleware/
│   │   ├── auth.js
│   │   ├── errorHandler.js
│   │   └── validator.js
│   ├── inngest/
│   │   └── functions.js
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.jsx
│   │   │   └── Sidebar.jsx
│   │   ├── layouts/
│   │   │   └── DashboardLayout.jsx
│   │   ├── pages/
│   │   │   ├── LandingPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── TechNewsPage.jsx
│   │   │   ├── JobMarketPage.jsx
│   │   │   ├── QuizPage.jsx
│   │   │   ├── ResumePage.jsx
│   │   │   ├── NotesPage.jsx
│   │   │   ├── ChatPage.jsx
│   │   │   └── ProfilePage.jsx
│   │   ├── store/
│   │   │   ├── store.js
│   │   │   └── slices/
│   │   │       ├── authSlice.js
│   │   │       ├── newsSlice.js
│   │   │       ├── jobSlice.js
│   │   │       ├── quizSlice.js
│   │   │       ├── resumeSlice.js
│   │   │       ├── noteSlice.js
│   │   │       └── chatSlice.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env.example
│   ├── .gitignore
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
└── README.md
```

## 📦 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher)
- **npm** or **yarn**
- **MongoDB** (Local or MongoDB Atlas)
- **Git**

### API Keys Required

1. **Google Gemini API Key** - [Get it here](https://makersuite.google.com/app/apikey) - For AI features (Resume, Chat) - **FREE tier available**
2. **News API Key** - [Get it here](https://newsapi.org/) - For tech news (FREE tier available)
3. **Adzuna Job API** - [Get it here](https://developer.adzuna.com/) - For job salaries (FREE tier available)
4. **Inngest Keys** - [Sign up here](https://www.inngest.com/) - Optional for scheduling (FREE tier available)

**Note:** See `API_SETUP_GUIDE.md` for detailed instructions on obtaining and configuring all API keys.

## 🚀 Installation

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd SmartGuide
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

## ⚙️ Configuration

### Backend Configuration

1. Create a `.env` file in the `backend` directory:

```bash
cd backend
copy .env.example .env  # Windows
# or
cp .env.example .env    # Linux/Mac
```

2. Update the `.env` file with your credentials:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/smartguide-db
# Or use MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/smartguide-db

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d

# API Keys
GEMINI_API_KEY=your_gemini_api_key_here
NEWS_API_KEY=your_news_api_key_here

# Inngest Configuration (Optional)
INNGEST_EVENT_KEY=your_inngest_event_key
INNGEST_SIGNING_KEY=your_inngest_signing_key

# Adzuna Job Search API (Free tier: 5,000 calls/month)
ADZUNA_APP_ID=your_adzuna_app_id
ADZUNA_APP_KEY=your_adzuna_app_key

# Frontend URL (for CORS)
CLIENT_URL=http://localhost:3000

# File Upload
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads
```

### Frontend Configuration

1. Create a `.env` file in the `frontend` directory:

```bash
cd frontend
copy .env.example .env  # Windows
# or
cp .env.example .env    # Linux/Mac
```

2. Update the `.env` file:

```env
VITE_API_URL=http://localhost:5000/api
VITE_APP_NAME=SmartGuide
```

## 🏃 Running the Application

### Option 1: Run Both Servers Separately

**Terminal 1 - Backend:**

```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**

```bash
cd frontend
npm run dev
```

### Option 2: Using Concurrently (Recommended)

Create a `package.json` in the root directory:

```json
{
  "name": "smartguide-platform",
  "version": "1.0.0",
  "scripts": {
    "install": "cd backend && npm install && cd ../frontend && npm install",
    "dev": "concurrently \"cd backend && npm run dev\" \"cd frontend && npm run dev\"",
    "server": "cd backend && npm run dev",
    "client": "cd frontend && npm run dev"
  },
  "devDependencies": {
    "concurrently": "^8.2.2"
  }
}
```

Then install concurrently and run:

```bash
npm install
npm run dev
```

### Access the Application

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000
- **API Health Check:** http://localhost:5000/api/health

## 📚 API Documentation

### Authentication Endpoints

```
POST   /api/auth/register          - Register new user
POST   /api/auth/login             - Login user
GET    /api/auth/me                - Get current user (Protected)
PUT    /api/auth/updatedetails     - Update user details (Protected)
PUT    /api/auth/updatepassword    - Update password (Protected)
```

### News Endpoints

```
GET    /api/news                   - Get all news
GET    /api/news/saved             - Get saved news (Protected)
POST   /api/news/:id/save          - Save/unsave news (Protected)
POST   /api/news/fetch             - Fetch latest news (Admin)
```

### Job Market Endpoints

```
GET    /api/jobs                   - Get all job salaries
GET    /api/jobs/:id               - Get job by ID
GET    /api/jobs/stats/overview    - Get job statistics
GET    /api/jobs/stats/techstack   - Get salary by tech stack
POST   /api/jobs                   - Create job entry (Admin)
PUT    /api/jobs/:id               - Update job (Admin)
DELETE /api/jobs/:id               - Delete job (Admin)
```

### Quiz Endpoints

```
GET    /api/quiz                   - Get all quizzes
GET    /api/quiz/:id               - Get quiz by ID
POST   /api/quiz/:id/submit        - Submit quiz attempt (Protected)
GET    /api/quiz/attempts          - Get user attempts (Protected)
GET    /api/quiz/attempts/:id      - Get attempt by ID (Protected)
GET    /api/quiz/:id/stats         - Get quiz statistics (Protected)
POST   /api/quiz                   - Create quiz (Admin)
```

### Resume Endpoints

```
GET    /api/resume                      - Get user resumes (Protected)
GET    /api/resume/:id                  - Get resume by ID (Protected)
POST   /api/resume                      - Create resume (Protected)
PUT    /api/resume/:id                  - Update resume (Protected)
DELETE /api/resume/:id                  - Delete resume (Protected)
POST   /api/resume/generate-summary     - Generate AI summary (Protected)
GET    /api/resume/cover-letters        - Get cover letters (Protected)
POST   /api/resume/cover-letters        - Create cover letter (Protected)
POST   /api/resume/cover-letters/generate - Generate AI cover letter (Protected)
```

### Notes Endpoints

```
GET    /api/notes                  - Get all notes (Protected)
GET    /api/notes/:id              - Get note by ID (Protected)
POST   /api/notes                  - Create note (Protected)
PUT    /api/notes/:id              - Update note (Protected)
DELETE /api/notes/:id              - Delete note (Protected)
PATCH  /api/notes/:id/pin          - Toggle pin (Protected)
PATCH  /api/notes/:id/archive      - Toggle archive (Protected)
PATCH  /api/notes/:id/tasks/:taskId - Update task (Protected)
```

### Chat Endpoints

```
GET    /api/chat                   - Get chat histories (Protected)
GET    /api/chat/:id               - Get chat by ID (Protected)
POST   /api/chat                   - Create new chat (Protected)
POST   /api/chat/:id/message       - Send message (Protected)
PUT    /api/chat/:id               - Update chat (Protected)
DELETE /api/chat/:id               - Delete chat (Protected)
PATCH  /api/chat/:id/pin           - Toggle pin (Protected)
DELETE /api/chat/:id/messages      - Clear messages (Protected)
```

### User Endpoints

```
GET    /api/users/profile          - Get user profile (Protected)
PUT    /api/users/profile          - Update profile (Protected)
GET    /api/users/stats            - Get user statistics (Protected)
```

## 🗄️ Database Models

### User Model

- Authentication details
- User preferences
- AI model selection
- Tech stack preferences

### TechNews Model

- News articles
- Categories and tags
- Saved by users
- View count

### JobSalary Model

- Job titles and categories
- Salary ranges
- Tech stack requirements
- Location and remote options
- Trending status

### Quiz Model

- Quiz details
- Questions and answers
- Difficulty levels
- Tech stack specific

### QuizAttempt Model

- User attempts
- Scores and results
- Time tracking

### Resume Model

- Personal information
- Experience, education, skills
- Projects and certifications
- Multiple sections

### CoverLetter Model

- Job-specific content
- AI-generated options
- Customization settings

### Note Model

- Content and categories
- Tasks integration
- Tags and colors
- Shared permissions

### ChatHistory Model

- Conversation history
- Multiple AI models
- Token tracking
- Metadata

## 🎨 Features Implementation Status

- [x] Project structure setup
- [x] Backend API with Express
- [x] MongoDB database models
- [x] JWT authentication
- [x] Frontend with React and Vite
- [x] Landing page
- [x] Login/Register pages
- [x] Dashboard layout
- [ ] Complete news feature UI
- [ ] Complete job market dashboard
- [ ] Complete quiz interface
- [ ] Complete resume builder
- [ ] Complete notes feature
- [ ] Complete AI chat interface
- [ ] Inngest integration for scheduled jobs
- [ ] File upload functionality
- [ ] Email notifications
- [ ] Advanced analytics

## 🚀 Deployment

### Backend Deployment (Railway, Render, or Heroku)

1. **Environment Variables:** Set all environment variables in your hosting platform
2. **Build Command:** `npm install`
3. **Start Command:** `npm start`
4. **MongoDB:** Use MongoDB Atlas for production

### Frontend Deployment (Vercel or Netlify)

1. **Build Command:** `npm run build`
2. **Output Directory:** `dist`
3. **Environment Variables:** Set `VITE_API_URL` to your backend URL

### Inngest Deployment

1. Deploy Inngest functions to Inngest Cloud
2. Configure webhook endpoints
3. Set up scheduled jobs for weekly updates

## 🧪 Testing

```bash
# Backend tests (to be implemented)
cd backend
npm test

# Frontend tests (to be implemented)
cd frontend
npm test
```

## � Automated News Fetching

### Overview

The platform automatically fetches the latest tech news daily at 6:00 AM using scheduled jobs. You can also manually trigger news fetching anytime.

### Automated Schedule (Inngest)

- **Frequency:** Daily at 6:00 AM
- **Source:** NewsAPI, Dev.to, Hacker News
- **Articles:** ~20-30 per day
- **Categories:** AI & ML, Web Dev, Mobile, Cloud, Cybersecurity, etc.

### Manual News Fetch (Anytime)

Run this command to immediately fetch the latest news:

```bash
cd backend
npm run fetch-news-now
```

This will:

- ✅ Fetch 15-20 latest tech articles from NewsAPI
- ✅ Save new articles to MongoDB
- ✅ Skip duplicates automatically
- ✅ Show summary of fetched articles

### Alternative: NewsAPI Script

```bash
cd backend
npm run fetch-news
```

### Setup News API Key

1. Get a free API key from [NewsAPI.org](https://newsapi.org/)
2. Add to your `.env` file:
   ```
   NEWS_API_KEY=your_actual_api_key_here
   ```
3. Restart your backend server

### For Development: Local Scheduler

If you want automated daily fetching without Inngest:

1. Uncomment the scheduler in `backend/server.js`:

   ```javascript
   // Import local scheduler
   import "./config/scheduler.js";
   ```

2. The news will automatically fetch daily at 6:00 AM using node-cron

### Troubleshooting

**Problem:** Not getting latest news?

**Solutions:**

1. Run manual fetch: `npm run fetch-news-now`
2. Check if NEWS_API_KEY is set in `.env`
3. Verify MongoDB connection
4. Check console logs for errors

**Problem:** "General Tech" validation error?

**Solution:** Already fixed! Category now defaults to "Other" instead of "General Tech"

## �📝 License

This project is licensed under the MIT License.

## 👥 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 🆘 Support

For support, email your-email@example.com or open an issue in the repository.

## 🙏 Acknowledgments

- OpenAI for GPT models
- Anthropic for Claude models
- News API for tech news
- Inngest for scheduled jobs
- The open-source community

---

**Built with ❤️ for your Final Year Project**

Good luck with your presentation! 🎓
