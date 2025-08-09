# FollowMap - MVP

フォローした人が訪れたお店だけが地図に表示されるSNS

## 🚀 Features

- **信頼性**: フォローしている友達や著名人が実際に訪れたお店のみ表示
- **話題性**: 共通の訪問体験を会話のネタにできる
- **プライバシー**: リアルタイム位置は共有せず、投稿履歴のみ地図化
- **必須メディア**: 写真1枚 + 動画1本 (5-15秒) の投稿
- **Places API**: Google Places APIによる正確な店舗情報

## 🛠️ Tech Stack

- **Frontend**: Next.js 15, TypeScript, TailwindCSS
- **Backend**: Supabase (PostgreSQL + Auth + Storage)
- **Maps**: Google Maps API + Places API
- **State Management**: Zustand
- **Validation**: Zod
- **Forms**: React Hook Form

## 📦 Getting Started

### Prerequisites

- Node.js 18.17+
- npm or yarn
- Supabase project
- Google Maps API key

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd followmap
```

2. Install dependencies
```bash
npm install
```

3. Set up environment variables
```bash
cp .env.example .env.local
```

Edit `.env.local` with your credentials:
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
GOOGLE_PLACES_API_KEY=your_google_places_api_key
```

4. Set up Supabase database
```bash
# Run migrations (when using Supabase CLI)
supabase db push

# Or manually execute the SQL in supabase/migrations/001_initial_schema.sql
```

5. Run the development server
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000)

## 📱 Current Features (MVP)

### ✅ Completed
- [x] User authentication (email-based)
- [x] Profile management
- [x] Database schema with RLS
- [x] Basic UI/UX framework
- [x] Responsive layout

### 🚧 In Progress
- [ ] Google Maps integration
- [ ] Post creation system
- [ ] Photo/video upload
- [ ] Follow system
- [ ] Real-time updates

### 📋 Planned
- [ ] Place search with Google Places API
- [ ] Map pins with user avatars
- [ ] Bottom sheet post cards
- [ ] "Want to go" lists
- [ ] Interest tags

## 🏗️ Project Structure

```
src/
├── app/                    # Next.js App Router pages
├── components/
│   ├── auth/              # Authentication components
│   ├── layout/            # Layout components
│   ├── map/               # Map-related components
│   ├── post/              # Post components
│   └── ui/                # Reusable UI components
├── lib/
│   ├── supabase/          # Supabase client & utilities
│   ├── validations/       # Zod schemas
│   └── utils.ts           # Utility functions
├── store/                 # Zustand state stores
└── types/                 # TypeScript definitions
```

## 🗄️ Database Schema

See `supabase/migrations/001_initial_schema.sql` for the complete database schema including:

- `profiles`: User profiles extending Supabase auth
- `places`: Cached Google Places data with geospatial indexing
- `posts`: User posts with photos, videos, and visibility settings
- `follows`: Unidirectional follow relationships
- `interests`: User interest tags
- `want_to_go`: Saved posts functionality

## 🔐 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL | ✅ |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key | ✅ |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key | ✅ |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | Google Maps JavaScript API key | ✅ |
| `GOOGLE_PLACES_API_KEY` | Google Places API key | ✅ |

## 🚀 Deployment

The app is optimized for Vercel deployment:

1. Push to GitHub
2. Connect to Vercel
3. Add environment variables
4. Deploy

## 📄 License

MIT License - see LICENSE file for details

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

**FollowMap** - Discover places through your network 🗺️✨
