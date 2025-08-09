-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create custom types
CREATE TYPE visibility_type AS ENUM ('followers', 'mutual', 'list');

-- Create profiles table (extends Supabase auth.users)
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  username VARCHAR(30) UNIQUE NOT NULL,
  display_name VARCHAR(100) NOT NULL,
  bio TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  CONSTRAINT username_format CHECK (username ~ '^[a-zA-Z0-9._]+$'),
  CONSTRAINT username_length CHECK (LENGTH(username) >= 3)
);

-- Create places table (cached from Google Places API)
CREATE TABLE public.places (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  google_place_id TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  formatted_address TEXT,
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  place_types TEXT[],
  cached_at TIMESTAMPTZ DEFAULT NOW(),
  
  CONSTRAINT valid_lat CHECK (lat >= -90 AND lat <= 90),
  CONSTRAINT valid_lng CHECK (lng >= -180 AND lng <= 180)
);

-- Create spatial index for location queries (using PostGIS if available)
CREATE INDEX IF NOT EXISTS idx_places_location 
  ON public.places USING btree (lat, lng);

-- Create posts table
CREATE TABLE public.posts (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  place_id UUID REFERENCES public.places(id) ON DELETE CASCADE NOT NULL,
  content TEXT,
  photo_url TEXT NOT NULL,
  video_url TEXT NOT NULL,
  visibility visibility_type DEFAULT 'followers'::visibility_type,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  CONSTRAINT content_length CHECK (LENGTH(content) <= 500)
);

-- Create follows table (unidirectional follow system)
CREATE TABLE public.follows (
  follower_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  followee_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  PRIMARY KEY (follower_id, followee_id),
  CONSTRAINT no_self_follow CHECK (follower_id != followee_id)
);

-- Create interests table for user tags
CREATE TABLE public.interests (
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  tag TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  PRIMARY KEY (user_id, tag),
  CONSTRAINT tag_format CHECK (LENGTH(tag) >= 1 AND LENGTH(tag) <= 50)
);

-- Create want_to_go table for saved posts
CREATE TABLE public.want_to_go (
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  post_id UUID REFERENCES public.posts(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  PRIMARY KEY (user_id, post_id)
);

-- Create indexes for better performance
CREATE INDEX idx_posts_user_created ON public.posts(user_id, created_at DESC);
CREATE INDEX idx_posts_place_created ON public.posts(place_id, created_at DESC);
CREATE INDEX idx_posts_created ON public.posts(created_at DESC);
CREATE INDEX idx_follows_follower ON public.follows(follower_id);
CREATE INDEX idx_follows_followee ON public.follows(followee_id);
CREATE INDEX idx_places_google_id ON public.places(google_place_id);

-- Enable Row Level Security (RLS) on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.places ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.want_to_go ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Public profiles are viewable by everyone" 
  ON public.profiles FOR SELECT 
  USING (true);

CREATE POLICY "Users can insert their own profile" 
  ON public.profiles FOR INSERT 
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile" 
  ON public.profiles FOR UPDATE 
  USING (auth.uid() = id);

-- Places policies (public read, authenticated users can insert)
CREATE POLICY "Places are viewable by everyone" 
  ON public.places FOR SELECT 
  USING (true);

CREATE POLICY "Authenticated users can insert places" 
  ON public.places FOR INSERT 
  TO authenticated 
  WITH CHECK (true);

-- Posts policies (visibility based on follow relationships)
CREATE POLICY "Users can view their own posts" 
  ON public.posts FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can view posts from followed users" 
  ON public.posts FOR SELECT 
  USING (
    visibility = 'followers' AND EXISTS (
      SELECT 1 FROM public.follows 
      WHERE follower_id = auth.uid() AND followee_id = user_id
    )
  );

CREATE POLICY "Users can view mutual follow posts" 
  ON public.posts FOR SELECT 
  USING (
    visibility = 'mutual' AND EXISTS (
      SELECT 1 FROM public.follows f1
      JOIN public.follows f2
        ON f1.follower_id = auth.uid()
       AND f1.followee_id = user_id
       AND f2.follower_id = user_id
       AND f2.followee_id = auth.uid()
    )
  );

CREATE POLICY "Users can create their own posts" 
  ON public.posts FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own posts" 
  ON public.posts FOR UPDATE 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own posts" 
  ON public.posts FOR DELETE 
  USING (auth.uid() = user_id);

-- Follow policies
CREATE POLICY "Follow relationships are publicly readable" 
  ON public.follows FOR SELECT 
  TO authenticated 
  USING (true);

CREATE POLICY "Users can manage their follows" 
  ON public.follows FOR INSERT 
  WITH CHECK (auth.uid() = follower_id);

CREATE POLICY "Users can delete their follows" 
  ON public.follows FOR DELETE 
  USING (auth.uid() = follower_id);

-- Interests policies
CREATE POLICY "Users can manage their own interests" 
  ON public.interests FOR ALL 
  USING (auth.uid() = user_id);

-- Want to go policies
CREATE POLICY "Users can manage their own want_to_go" 
  ON public.want_to_go FOR ALL 
  USING (auth.uid() = user_id);

-- Create functions for common queries
CREATE OR REPLACE FUNCTION get_posts_in_radius(
  user_lat DOUBLE PRECISION,
  user_lng DOUBLE PRECISION,
  radius_meters INTEGER,
  requesting_user_id UUID
)
RETURNS TABLE (
  id UUID,
  content TEXT,
  photo_url TEXT,
  video_url TEXT,
  created_at TIMESTAMPTZ,
  user_data JSON,
  place_data JSON
) AS $$
BEGIN
  RETURN QUERY
  WITH followed_users AS (
    SELECT followee_id 
    FROM public.follows 
    WHERE follower_id = requesting_user_id
    UNION
    SELECT requesting_user_id -- Include user's own posts
  ),
  nearby_posts AS (
    SELECT p.*
    FROM public.posts p
    JOIN public.places pl ON p.place_id = pl.id
    WHERE p.user_id IN (SELECT followee_id FROM followed_users)
    AND (
      -- Simple distance calculation (rough approximation)
      ABS(pl.lat - user_lat) < (radius_meters::DOUBLE PRECISION / 111000.0) AND
      ABS(pl.lng - user_lng) < (radius_meters::DOUBLE PRECISION / (111000.0 * COS(RADIANS(user_lat))))
    )
    ORDER BY p.created_at DESC
    LIMIT 100
  )
  SELECT 
    np.id,
    np.content,
    np.photo_url,
    np.video_url,
    np.created_at,
    JSON_BUILD_OBJECT(
      'id', pr.id,
      'username', pr.username,
      'display_name', pr.display_name,
      'avatar_url', pr.avatar_url
    ) as user_data,
    JSON_BUILD_OBJECT(
      'id', pl.id,
      'google_place_id', pl.google_place_id,
      'name', pl.name,
      'formatted_address', pl.formatted_address,
      'lat', pl.lat,
      'lng', pl.lng
    ) as place_data
  FROM nearby_posts np
  JOIN public.profiles pr ON np.user_id = pr.id
  JOIN public.places pl ON np.place_id = pl.id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger function to update updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_posts_updated_at
  BEFORE UPDATE ON public.posts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();