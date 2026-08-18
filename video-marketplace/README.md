# StreamVibe - Video Streaming & Creator Platform

A modern, high-performance **Video Platform & Creator Studio** built with **React 18 + TypeScript + Tailwind CSS + Supabase**.

---

## Features

- **Creator Studio & Dashboard**:
  - Drag-and-drop video upload with real-time progress bar.
  - Automatic thumbnail frame capture or custom poster image upload.
  - Metadata management (Title, Description, Categories, Tags).
  - Video Manager table to edit details, delete content, and toggle visibility.
  - Creator Analytics with views trajectory chart, like ratios, and performance metrics.

- **Main Video Streaming Web App**:
  - **Custom Video Player**:
    - HTML5 custom player with floating dark glass controls.
    - Timeline scrubber with hover timestamp preview.
    - Playback speed control (0.5x - 2x).
    - Theater Mode, Picture-in-Picture (PiP), and Fullscreen.
    - Keyboard hotkeys (`Space` for play/pause, `F` for fullscreen, `M` for mute, Arrow keys for seek).
  - **Community & Social**:
    - Real-time like/dislike reactions with instant counters.
    - Threaded nested comments with author replies, deletion, and likes.
    - Creator subscription toggle with dynamic subscriber counts.
  - **Explore & Search**:
    - Instant category pills filter (Tech & Code, Cinematography, 3D & Animation, Gaming, Tutorials, AI & Tools).
    - Keyword search across titles, creators, descriptions, and tags.
    - Sorting by Most Popular, Most Liked, and Newest.
  - **User Library**:
    - Quick access to Liked Videos, Saved Watchlists, and Playback Watch History.

---

## Supabase Backend Setup (Optional)

The application includes a dual-mode adapter. It runs seamlessly out of the box in **Demo Mode** with pre-populated videos, likes, and comments.

To connect your live **Supabase** backend:

1. Create a project at [supabase.com](https://supabase.com).
2. Go to the **SQL Editor** and run the contents of [`supabase/schema.sql`](supabase/schema.sql).
3. In **Storage**, create public buckets named:
   - `videos` (Public)
   - `thumbnails` (Public)
   - `avatars` (Public)
4. Copy your project URL and anon public key into `.env`:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```
5. Restart the development server.

---

## Quick Start

```bash
# Navigate to project directory
cd video-marketplace

# Install dependencies
npm install

# Start development server
npm run dev
```

Visit `http://localhost:3000` in your browser.
