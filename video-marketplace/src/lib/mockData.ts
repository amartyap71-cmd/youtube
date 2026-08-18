import { UserProfile, Video, Comment, VideoCategory } from '../types';

export const CATEGORIES: VideoCategory[] = [
  { id: 'all', label: 'All' },
  { id: 'tech', label: 'Tech & Code' },
  { id: 'cinematic', label: 'Cinematography' },
  { id: '3d', label: '3D & Animation' },
  { id: 'gaming', label: 'Gaming' },
  { id: 'tutorials', label: 'Tutorials' },
  { id: 'ai', label: 'AI & Tools' },
  { id: 'music', label: 'Sound & Music' },
];

export const MOCK_USERS: UserProfile[] = [];

export const INITIAL_VIDEOS: Video[] = [];

export const INITIAL_COMMENTS: Comment[] = [];
