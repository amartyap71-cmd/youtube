export interface UserProfile {
  id: string;
  username: string;
  full_name: string;
  avatar_url: string;
  banner_url?: string;
  bio?: string;
  subscribers_count: number;
  created_at: string;
  is_subscribed?: boolean;
}

export interface Video {
  id: string;
  user_id: string;
  title: string;
  description: string;
  video_url: string;
  thumbnail_url: string;
  duration: number; // in seconds
  category: string;
  tags: string[];
  views_count: number;
  likes_count: number;
  is_published: boolean;
  created_at: string;
  user?: UserProfile;
  is_liked?: boolean;
  is_disliked?: boolean;
}

export interface Comment {
  id: string;
  video_id: string;
  user_id: string;
  parent_id?: string | null;
  content: string;
  likes_count: number;
  created_at: string;
  user?: UserProfile;
  replies?: Comment[];
  is_liked?: boolean;
}

export interface VideoCategory {
  id: string;
  label: string;
  icon?: string;
}

export interface CreatorAnalytics {
  totalViews: number;
  totalLikes: number;
  totalComments: number;
  subscribersCount: number;
  viewsByDay: { date: string; views: number }[];
  topVideos: Video[];
}

export interface UploadVideoPayload {
  title: string;
  description: string;
  category: string;
  tags: string[];
  videoFile?: File;
  videoUrl?: string;
  thumbnailFile?: File;
  thumbnailUrl?: string;
  duration?: number;
}
