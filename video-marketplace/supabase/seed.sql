-- ==============================================================================
-- SAMPLE SEED DATA FOR SUPABASE
-- ==============================================================================

-- Sample profiles
INSERT INTO public.profiles (id, username, full_name, avatar_url, bio, subscribers_count)
VALUES
  ('00000000-0000-0000-0000-000000000001', 'alex_creates', 'Alex Rivera', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80', 'Indie Filmmaker & 3D Visual Artist exploring digital worlds.', 142000),
  ('00000000-0000-0000-0000-000000000002', 'tech_pulse', 'Marcus Vance', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80', 'Senior Software Architect & Full-stack Web Enthusiast.', 89000),
  ('00000000-0000-0000-0000-000000000003', 'blender_studio', 'Open Source Media', 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80', 'Open source cinematic animations & computer graphics showcase.', 520000)
ON CONFLICT (id) DO NOTHING;

-- Sample videos
INSERT INTO public.videos (id, user_id, title, description, video_url, thumbnail_url, duration, category, tags, views_count, likes_count, is_published)
VALUES
  (
    '10000000-0000-0000-0000-000000000001',
    '00000000-0000-0000-0000-000000000003',
    'Big Buck Bunny - Open CGI Film 4K',
    'A large and lovable rabbit deals with bullying forest creatures in this iconic open-source 3D animated film produced by the Blender Foundation.',
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=1280&auto=format&fit=crop&q=80',
    596,
    '3D & Animation',
    ARRAY['animation', 'blender', '3d', 'cgi', 'open-source'],
    1240500,
    89300,
    true
  ),
  (
    '10000000-0000-0000-0000-000000000002',
    '00000000-0000-0000-0000-000000000001',
    'Tears of Steel - Sci-Fi VFX Showcase',
    'Exploring dystopian future robotics and futuristic visual effects set in Amsterdam. An ambitious open VFX movie pipeline.',
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=1280&auto=format&fit=crop&q=80',
    734,
    'Cinematography',
    ARRAY['scifi', 'vfx', 'cinematic', 'filmmaking'],
    842000,
    62100,
    true
  ),
  (
    '10000000-0000-0000-0000-000000000003',
    '00000000-0000-0000-0000-000000000002',
    'Building Ultra-Fast Web Apps with Next.js & Supabase',
    'In-depth architectural breakdown on combining high performance client rendering, real-time Postgres subscriptions, and edge compute.',
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1280&auto=format&fit=crop&q=80',
    902,
    'Tech & Code',
    ARRAY['programming', 'supabase', 'react', 'fullstack'],
    345200,
    28400,
    true
  )
ON CONFLICT (id) DO NOTHING;
