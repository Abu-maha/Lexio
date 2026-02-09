# Lexio - AI-Powered Writing Assistant

Lexio is an AI-powered writing assistant that helps users write better, faster, and with more confidence. Built with React, Node.js, Supabase, and OpenRouter AI.

## Features

### Core Writing Features
- **Real-time Grammar & Spelling**: Color-coded underlines for errors (red for errors, amber for warnings, blue for suggestions)
- **One-Click Fixes**: Accept or dismiss suggestions with clear explanations
- **Style Improvements**: AI-powered suggestions for better word choice and sentence structure
- **Clarity Analysis**: Simplify complex sentences and improve readability
- **Readability Scoring**: Flesch-Kincaid reading level analysis
- **Tone Detection**: Analyze formal, casual, academic, and professional tones
- **Passive Voice Detection**: Identify and improve passive voice usage
- **Paraphrasing**: Rewrite text in different tones (professional, casual, academic, creative)

### User Experience
- **Rich-Text Editor**: Clean, distraction-free writing environment (TipTap)
- **Document Management**: Save, organize, and manage multiple documents
- **Analytics Dashboard**: Track writing progress with word counts and trends
- **Export Options**: Export to PDF and Word formats (coming soon)
- **Auto-Save**: Never lose your work

### Technical Features
- **JWT Authentication**: Secure user authentication with refresh tokens
- **Rate Limiting**: API rate limiting for security
- **Supabase**: PostgreSQL database with Row Level Security
- **OpenRouter AI**: Access to Claude and other AI models
- **TypeScript**: Full type safety across the codebase
- **Responsive Design**: Works on desktop and mobile devices

## Tech Stack

### Frontend
- React 18 with TypeScript
- Vite for fast development
- TipTap for rich-text editing
- Tailwind CSS for styling
- Zustand for state management
- Chart.js for analytics visualization
- React Router for navigation

### Backend
- Node.js with Express
- TypeScript
- Supabase (PostgreSQL)
- JWT authentication
- OpenRouter AI API integration
- Winston for logging

## Project Structure

```
Lexio/
├── backend/
│   ├── src/
│   │   ├── config/          # Configuration files
│   │   ├── controllers/     # Route controllers
│   │   ├── middleware/      # Express middleware
│   │   ├── routes/          # API routes
│   │   ├── services/        # Business logic (OpenRouter AI)
│   │   ├── utils/           # Utility functions
│   │   └── index.ts         # Entry point
│   ├── supabase-schema.sql  # Database schema
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── pages/           # Page components
│   │   ├── stores/          # Zustand stores
│   │   ├── services/        # API services
│   │   ├── styles/          # Global styles
│   │   ├── types/           # TypeScript types
│   │   └── utils/           # Utility functions
│   ├── package.json
│   └── vite.config.ts
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 18+
- Supabase account (free tier works)
- OpenRouter API key

### Installation

1. **Clone the repository**
   ```bash
   cd Lexio
   ```

2. **Set up Supabase**
   - Create a new project at [supabase.com](https://supabase.com)
   - Go to the SQL Editor in Supabase dashboard
   - Copy and run the contents of `backend/supabase-schema.sql`
   - Get your Supabase URL and anon key from Project Settings > API

3. **Get OpenRouter API Key**
   - Sign up at [openrouter.ai](https://openrouter.ai)
   - Get your API key from the dashboard

4. **Set up the backend**
   ```bash
   cd backend
   cp .env.example .env
   # Edit .env with your Supabase and OpenRouter credentials
   npm install
   ```

5. **Set up the frontend**
   ```bash
   cd ../frontend
   npm install
   ```

6. **Configure environment variables**

   Backend `.env`:
   ```env
   PORT=5000
   NODE_ENV=development
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_KEY=your-anon-key
   SUPABASE_SERVICE_KEY=your-service-role-key
   JWT_SECRET=your-super-secret-jwt-key
   JWT_REFRESH_SECRET=your-refresh-token-secret
   OPENROUTER_API_KEY=sk-or-v1-your-openrouter-api-key
   OPENROUTER_MODEL=anthropic/claude-sonnet-4-20250514
   CORS_ORIGIN=http://localhost:5173
   ```

### Running the Application

1. **Start the backend**
   ```bash
   cd backend
   npm run dev
   ```

2. **Start the frontend** (in a new terminal)
   ```bash
   cd frontend
   npm run dev
   ```

3. **Open the application**
   Navigate to `http://localhost:5173`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/refresh-token` - Refresh access token
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update profile
- `PUT /api/auth/password` - Change password

### Documents
- `POST /api/documents` - Create document
- `GET /api/documents` - List documents
- `GET /api/documents/:id` - Get document
- `PUT /api/documents/:id` - Update document
- `DELETE /api/documents/:id` - Delete document
- `POST /api/documents/:id/analyze` - Analyze document
- `POST /api/documents/:id/suggestions/:suggestionId/accept` - Accept suggestion
- `POST /api/documents/:id/suggestions/:suggestionId/reject` - Reject suggestion
- `POST /api/documents/paraphrase` - Paraphrase text
- `GET /api/documents/analytics` - Get analytics

## Key Features Implementation

### Real-time Grammar Checking
The application uses OpenRouter AI (Claude) to analyze text and provide:
- Grammar errors (red underline)
- Spelling mistakes (amber underline)
- Style improvements (blue underline)
- Clarity suggestions (purple underline)
- Tone adjustments (pink underline)

### Analytics Dashboard
Track your writing progress with:
- Total documents created
- Total words written
- Writing trends over time
- Suggestion acceptance rates
- Average readability scores

### User Preferences
Customize your experience:
- Light/Dark/System theme
- Auto-save toggle
- Grammar checking on/off
- Spell checking on/off
- Style suggestions on/off
- Tone detection on/off

## Development

### Backend Development
```bash
cd backend
npm run dev       # Development with hot reload
npm run build     # Build for production
npm start         # Start production server
```

### Frontend Development
```bash
cd frontend
npm run dev       # Development server
npm run build     # Build for production
npm run preview   # Preview production build
```

## Security Features

- JWT-based authentication with refresh tokens
- Password hashing with bcrypt
- Rate limiting on API endpoints
- Helmet.js security headers
- CORS configuration
- Supabase Row Level Security (RLS)
- Input validation

## Performance Considerations

- Supabase indexing for fast queries
- Efficient AI API calls with retry logic
- Lazy loading of components
- Optimized build with Vite

## Future Enhancements

- Real-time collaboration
- Browser extension
- Mobile app
- More AI features (summarization, translation)
- Export to more formats
- Team features

## License

MIT License - see LICENSE file for details

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Support

For support, email support@lexio.app or open an issue on GitHub.
