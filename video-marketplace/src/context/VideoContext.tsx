import React, { createContext, useContext, useState, useEffect } from 'react';
import { Video, Comment, UploadVideoPayload, CreatorAnalytics, UserProfile } from '../types';
import { supabase, isSupabaseConfigured, uploadVideoFile, uploadThumbnailFile, extractThumbnailFromVideo } from '../lib/supabase';
import { INITIAL_VIDEOS, INITIAL_COMMENTS } from '../lib/mockData';
import { useAuth } from './AuthContext';

interface VideoContextType {
  videos: Video[];
  comments: Record<string, Comment[]>;
  searchQuery: string;
  selectedCategory: string;
  likedVideoIds: string[];
  savedVideoIds: string[];
  watchHistory: { video: Video; watchedAt: string }[];
  isLoadingVideos: boolean;
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (cat: string) => void;
  getVideoById: (id: string) => Video | undefined;
  getCommentsForVideo: (videoId: string) => Comment[];
  uploadVideo: (payload: UploadVideoPayload, onProgress?: (p: number) => void) => Promise<Video>;
  updateVideo: (videoId: string, updates: Partial<Video>) => Promise<void>;
  deleteVideo: (videoId: string) => Promise<void>;
  toggleLikeVideo: (videoId: string) => Promise<void>;
  toggleSaveVideo: (videoId: string) => void;
  addComment: (videoId: string, content: string, parentId?: string | null) => Promise<Comment>;
  deleteComment: (commentId: string, videoId: string) => Promise<void>;
  toggleLikeComment: (commentId: string, videoId: string) => void;
  toggleSubscribe: (creatorId: string) => Promise<void>;
  incrementViews: (videoId: string) => void;
  getCreatorAnalytics: (creatorId: string) => CreatorAnalytics;
  refreshVideos: () => Promise<void>;
}

const VideoContext = createContext<VideoContextType | undefined>(undefined);

const VIDEOS_STORAGE_KEY = 'streamvibe_videos_store';
const COMMENTS_STORAGE_KEY = 'streamvibe_comments_store';
const LIKED_STORAGE_KEY = 'streamvibe_liked_videos';
const SAVED_STORAGE_KEY = 'streamvibe_saved_videos';
const HISTORY_STORAGE_KEY = 'streamvibe_watch_history';

export const VideoProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser } = useAuth();
  const isSupabase = isSupabaseConfigured();

  const [videos, setVideos] = useState<Video[]>(() => {
    const saved = localStorage.getItem(VIDEOS_STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return INITIAL_VIDEOS;
      }
    }
    return INITIAL_VIDEOS;
  });

  const [comments, setComments] = useState<Record<string, Comment[]>>(() => {
    const saved = localStorage.getItem(COMMENTS_STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return {};
      }
    }
    return {};
  });

  const [likedVideoIds, setLikedVideoIds] = useState<string[]>(() => {
    const saved = localStorage.getItem(LIKED_STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  });

  const [savedVideoIds, setSavedVideoIds] = useState<string[]>(() => {
    const saved = localStorage.getItem(SAVED_STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  });

  const [watchHistory, setWatchHistory] = useState<{ video: Video; watchedAt: string }[]>(() => {
    const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  });

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isLoadingVideos, setIsLoadingVideos] = useState<boolean>(false);

  // Sync to LocalStorage
  useEffect(() => {
    localStorage.setItem(VIDEOS_STORAGE_KEY, JSON.stringify(videos));
  }, [videos]);

  useEffect(() => {
    localStorage.setItem(COMMENTS_STORAGE_KEY, JSON.stringify(comments));
  }, [comments]);

  useEffect(() => {
    localStorage.setItem(LIKED_STORAGE_KEY, JSON.stringify(likedVideoIds));
  }, [likedVideoIds]);

  useEffect(() => {
    localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedVideoIds));
  }, [savedVideoIds]);

  useEffect(() => {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(watchHistory));
  }, [watchHistory]);

  // Fetch videos from Supabase if connected
  const refreshVideos = async () => {
    if (!isSupabase) return;
    setIsLoadingVideos(true);
    try {
      const { data: dbVideos, error } = await supabase
        .from('videos')
        .select(`
          *,
          user:profiles(*)
        `)
        .order('created_at', { ascending: false });

      if (dbVideos && !error) {
        const formatted: Video[] = dbVideos.map(v => ({
          id: v.id,
          user_id: v.user_id,
          title: v.title,
          description: v.description || '',
          video_url: v.video_url,
          thumbnail_url: v.thumbnail_url,
          duration: Number(v.duration) || 0,
          category: v.category || 'General',
          tags: v.tags || [],
          views_count: v.views_count || 0,
          likes_count: v.likes_count || 0,
          is_published: v.is_published,
          created_at: v.created_at,
          user: v.user ? {
            id: v.user.id,
            username: v.user.username,
            full_name: v.user.full_name || v.user.username,
            avatar_url: v.user.avatar_url,
            bio: v.user.bio,
            subscribers_count: v.user.subscribers_count || 0,
            created_at: v.user.created_at,
          } : undefined
        }));
        setVideos(formatted);
      }
    } catch (err) {
      console.warn('Error fetching Supabase videos:', err);
    } finally {
      setIsLoadingVideos(false);
    }
  };

  useEffect(() => {
    if (isSupabase) {
      refreshVideos();
    }
  }, [isSupabase]);

  const defaultCreator: UserProfile = {
    id: currentUser?.id || 'creator',
    username: currentUser?.username || 'creator',
    full_name: currentUser?.full_name || 'Creator',
    avatar_url: currentUser?.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    subscribers_count: 0,
    created_at: new Date().toISOString(),
  };

  const getVideoById = (id: string) => {
    const video = videos.find(v => v.id === id);
    if (!video) return undefined;
    return {
      ...video,
      is_liked: likedVideoIds.includes(video.id),
      user: video.user || defaultCreator,
    };
  };

  const getCommentsForVideo = (videoId: string) => {
    return comments[videoId] || [];
  };

  const uploadVideo = async (
    payload: UploadVideoPayload,
    onProgress?: (p: number) => void
  ): Promise<Video> => {
    let finalVideoUrl = payload.videoUrl || '';
    let finalThumbnailUrl = payload.thumbnailUrl || '';

    // If a physical video file was uploaded
    if (payload.videoFile) {
      finalVideoUrl = await uploadVideoFile(payload.videoFile, onProgress);

      // If no thumbnail provided, extract frame from video file
      if (!finalThumbnailUrl && !payload.thumbnailFile) {
        finalThumbnailUrl = await extractThumbnailFromVideo(payload.videoFile);
      }
    }

    // If custom thumbnail file uploaded
    if (payload.thumbnailFile) {
      finalThumbnailUrl = await uploadThumbnailFile(payload.thumbnailFile);
    }

    if (!finalThumbnailUrl) {
      finalThumbnailUrl = 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1280&auto=format&fit=crop&q=80';
    }

    const creator = currentUser || defaultCreator;
    const newVideoId = `vid-${Date.now()}`;

    const newVideo: Video = {
      id: newVideoId,
      user_id: creator.id,
      title: payload.title.trim(),
      description: payload.description.trim(),
      video_url: finalVideoUrl || '',
      thumbnail_url: finalThumbnailUrl,
      duration: payload.duration || 120,
      category: payload.category || 'General',
      tags: payload.tags.length > 0 ? payload.tags : ['video'],
      views_count: 1,
      likes_count: 0,
      is_published: true,
      created_at: new Date().toISOString(),
      user: creator,
      is_liked: false,
    };

    // Optimistically update local video list
    setVideos(prev => [newVideo, ...prev]);

    // Save to Supabase if connected
    if (isSupabase && currentUser) {
      try {
        await supabase.from('videos').insert({
          user_id: currentUser.id,
          title: newVideo.title,
          description: newVideo.description,
          video_url: newVideo.video_url,
          thumbnail_url: newVideo.thumbnail_url,
          duration: newVideo.duration,
          category: newVideo.category,
          tags: newVideo.tags,
          views_count: 1,
          likes_count: 0,
          is_published: true,
        });
      } catch (e) {
        console.warn('Error inserting to Supabase:', e);
      }
    }

    return newVideo;
  };

  const updateVideo = async (videoId: string, updates: Partial<Video>) => {
    setVideos(prev =>
      prev.map(v => (v.id === videoId ? { ...v, ...updates } : v))
    );

    if (isSupabase) {
      try {
        await supabase
          .from('videos')
          .update(updates)
          .eq('id', videoId);
      } catch (err) {
        console.error('Error updating video in Supabase:', err);
      }
    }
  };

  const deleteVideo = async (videoId: string) => {
    setVideos(prev => prev.filter(v => v.id !== videoId));
    setLikedVideoIds(prev => prev.filter(id => id !== videoId));
    setSavedVideoIds(prev => prev.filter(id => id !== videoId));

    if (isSupabase) {
      try {
        await supabase.from('videos').delete().eq('id', videoId);
      } catch (err) {
        console.error('Error deleting video in Supabase:', err);
      }
    }
  };

  const toggleLikeVideo = async (videoId: string) => {
    const isCurrentlyLiked = likedVideoIds.includes(videoId);
    let updatedLikes: string[];

    if (isCurrentlyLiked) {
      updatedLikes = likedVideoIds.filter(id => id !== videoId);
    } else {
      updatedLikes = [...likedVideoIds, videoId];
    }
    setLikedVideoIds(updatedLikes);

    setVideos(prev =>
      prev.map(v => {
        if (v.id === videoId) {
          const delta = isCurrentlyLiked ? -1 : 1;
          return {
            ...v,
            likes_count: Math.max(0, (v.likes_count || 0) + delta),
            is_liked: !isCurrentlyLiked,
          };
        }
        return v;
      })
    );

    if (isSupabase && currentUser) {
      try {
        if (isCurrentlyLiked) {
          await supabase
            .from('video_likes')
            .delete()
            .match({ video_id: videoId, user_id: currentUser.id });
        } else {
          await supabase
            .from('video_likes')
            .upsert({ video_id: videoId, user_id: currentUser.id, is_like: true });
        }
      } catch (err) {
        console.warn('Supabase like sync error:', err);
      }
    }
  };

  const toggleSaveVideo = (videoId: string) => {
    setSavedVideoIds(prev =>
      prev.includes(videoId) ? prev.filter(id => id !== videoId) : [...prev, videoId]
    );
  };

  const addComment = async (
    videoId: string,
    content: string,
    parentId?: string | null
  ): Promise<Comment> => {
    const author = currentUser || defaultCreator;
    const newComment: Comment = {
      id: `comm-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      video_id: videoId,
      user_id: author.id,
      parent_id: parentId || null,
      content: content.trim(),
      likes_count: 0,
      created_at: new Date().toISOString(),
      user: author,
      replies: [],
      is_liked: false,
    };

    setComments(prev => {
      const existing = prev[videoId] || [];
      if (parentId) {
        const updated = existing.map(c => {
          if (c.id === parentId) {
            return {
              ...c,
              replies: [...(c.replies || []), newComment],
            };
          }
          return c;
        });
        return { ...prev, [videoId]: updated };
      } else {
        return {
          ...prev,
          [videoId]: [newComment, ...existing],
        };
      }
    });

    if (isSupabase && currentUser) {
      try {
        await supabase.from('video_comments').insert({
          video_id: videoId,
          user_id: currentUser.id,
          parent_id: parentId || null,
          content: content.trim(),
        });
      } catch (err) {
        console.warn('Supabase comment sync error:', err);
      }
    }

    return newComment;
  };

  const deleteComment = async (commentId: string, videoId: string) => {
    setComments(prev => {
      const existing = prev[videoId] || [];
      const filtered = existing
        .filter(c => c.id !== commentId)
        .map(c => ({
          ...c,
          replies: (c.replies || []).filter(r => r.id !== commentId),
        }));
      return { ...prev, [videoId]: filtered };
    });

    if (isSupabase) {
      try {
        await supabase.from('video_comments').delete().eq('id', commentId);
      } catch (err) {
        console.warn('Supabase comment delete error:', err);
      }
    }
  };

  const toggleLikeComment = (commentId: string, videoId: string) => {
    setComments(prev => {
      const existing = prev[videoId] || [];
      const updated = existing.map(c => {
        if (c.id === commentId) {
          const isLiked = !c.is_liked;
          return {
            ...c,
            is_liked: isLiked,
            likes_count: Math.max(0, (c.likes_count || 0) + (isLiked ? 1 : -1)),
          };
        }
        if (c.replies && c.replies.length > 0) {
          const updatedReplies = c.replies.map(r => {
            if (r.id === commentId) {
              const isLiked = !r.is_liked;
              return {
                ...r,
                is_liked: isLiked,
                likes_count: Math.max(0, (r.likes_count || 0) + (isLiked ? 1 : -1)),
              };
            }
            return r;
          });
          return { ...c, replies: updatedReplies };
        }
        return c;
      });
      return { ...prev, [videoId]: updated };
    });
  };

  const toggleSubscribe = async (creatorId: string) => {
    setVideos(prev =>
      prev.map(v => {
        if (v.user && v.user.id === creatorId) {
          const isSub = !v.user.is_subscribed;
          const delta = isSub ? 1 : -1;
          return {
            ...v,
            user: {
              ...v.user,
              is_subscribed: isSub,
              subscribers_count: Math.max(0, (v.user.subscribers_count || 0) + delta),
            },
          };
        }
        return v;
      })
    );
  };

  const incrementViews = (videoId: string) => {
    setVideos(prev =>
      prev.map(v => (v.id === videoId ? { ...v, views_count: (v.views_count || 0) + 1 } : v))
    );

    const video = videos.find(v => v.id === videoId);
    if (video) {
      setWatchHistory(prev => {
        const filtered = prev.filter(h => h.video.id !== videoId);
        return [{ video, watchedAt: new Date().toISOString() }, ...filtered.slice(0, 40)];
      });
    }

    if (isSupabase) {
      Promise.resolve(supabase.rpc('increment_video_views', { vid: videoId })).catch(() => {});
    }
  };

  const getCreatorAnalytics = (creatorId: string): CreatorAnalytics => {
    const creatorVideos = videos.filter(v => v.user_id === creatorId || v.user?.id === creatorId);
    const totalViews = creatorVideos.reduce((acc, v) => acc + (v.views_count || 0), 0);
    const totalLikes = creatorVideos.reduce((acc, v) => acc + (v.likes_count || 0), 0);
    
    let totalComments = 0;
    creatorVideos.forEach(v => {
      const comms = comments[v.id] || [];
      totalComments += comms.length;
      comms.forEach(c => {
        if (c.replies) totalComments += c.replies.length;
      });
    });

    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const viewsByDay = days.map((day, idx) => ({
      date: day,
      views: totalViews > 0 ? Math.floor((totalViews / 10) * (0.6 + idx * 0.12)) : 0,
    }));

    return {
      totalViews,
      totalLikes,
      totalComments,
      subscribersCount: creatorVideos[0]?.user?.subscribers_count || 0,
      viewsByDay,
      topVideos: [...creatorVideos].sort((a, b) => b.views_count - a.views_count).slice(0, 5),
    };
  };

  return (
    <VideoContext.Provider
      value={{
        videos,
        comments,
        searchQuery,
        selectedCategory,
        likedVideoIds,
        savedVideoIds,
        watchHistory,
        isLoadingVideos,
        setSearchQuery,
        setSelectedCategory,
        getVideoById,
        getCommentsForVideo,
        uploadVideo,
        updateVideo,
        deleteVideo,
        toggleLikeVideo,
        toggleSaveVideo,
        addComment,
        deleteComment,
        toggleLikeComment,
        toggleSubscribe,
        incrementViews,
        getCreatorAnalytics,
        refreshVideos,
      }}
    >
      {children}
    </VideoContext.Provider>
  );
};

export const useVideos = () => {
  const context = useContext(VideoContext);
  if (!context) {
    throw new Error('useVideos must be used within a VideoProvider');
  }
  return context;
};
