import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = () => {
  return Boolean(
    supabaseUrl &&
    supabaseAnonKey &&
    supabaseUrl !== 'https://your-project-id.supabase.co' &&
    !supabaseUrl.includes('placeholder')
  );
};

// Create the Supabase client only if URL is valid or create a fallback dummy
export const supabase = isSupabaseConfigured()
  ? createClient(supabaseUrl, supabaseAnonKey)
  : createClient('https://mock-streamvibe.supabase.co', 'mock-anon-key-streamvibe');

/**
 * Uploads a video file either to Supabase Storage ('videos' bucket)
 * or creates an Object URL in demo mode with realistic progress simulation.
 */
export async function uploadVideoFile(
  file: File,
  onProgress?: (progress: number) => void
): Promise<string> {
  if (!isSupabaseConfigured()) {
    // Realistic simulated progress curve for instant local testing
    return new Promise((resolve) => {
      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.floor(Math.random() * 18) + 12;
        if (progress >= 100) {
          progress = 100;
          if (onProgress) onProgress(progress);
          clearInterval(interval);
          const localUrl = URL.createObjectURL(file);
          resolve(localUrl);
        } else {
          if (onProgress) onProgress(progress);
        }
      }, 150);
    });
  }

  // Supabase Storage upload
  try {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
    const filePath = `uploads/${fileName}`;

    if (onProgress) onProgress(30);

    const { error: uploadError } = await supabase.storage
      .from('videos')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) {
      console.warn('Supabase storage upload error, falling back to blob URL:', uploadError.message);
      return URL.createObjectURL(file);
    }

    if (onProgress) onProgress(90);

    const { data } = supabase.storage.from('videos').getPublicUrl(filePath);
    if (onProgress) onProgress(100);
    return data.publicUrl;
  } catch (err) {
    console.error('Error in video upload:', err);
    return URL.createObjectURL(file);
  }
}

/**
 * Uploads a thumbnail file to Supabase Storage ('thumbnails' bucket)
 * or creates an Object URL in demo mode.
 */
export async function uploadThumbnailFile(file: File): Promise<string> {
  if (!isSupabaseConfigured()) {
    return URL.createObjectURL(file);
  }

  try {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
    const filePath = `thumbnails/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('thumbnails')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) {
      console.warn('Supabase thumbnail upload error, fallback to blob:', uploadError.message);
      return URL.createObjectURL(file);
    }

    const { data } = supabase.storage.from('thumbnails').getPublicUrl(filePath);
    return data.publicUrl;
  } catch (err) {
    console.error('Error in thumbnail upload:', err);
    return URL.createObjectURL(file);
  }
}

/**
 * Extracts a frame from a local video File to use as an instant video thumbnail.
 */
export function extractThumbnailFromVideo(videoFile: File): Promise<string> {
  return new Promise((resolve) => {
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.src = URL.createObjectURL(videoFile);
    video.muted = true;
    video.playsInline = true;

    video.onloadedmetadata = () => {
      // Seek to 1s or 20% of duration
      video.currentTime = Math.min(1.5, video.duration * 0.2);
    };

    video.onseeked = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth || 1280;
        canvas.height = video.videoHeight || 720;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
          resolve(dataUrl);
        } else {
          resolve('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1280&auto=format&fit=crop&q=80');
        }
      } catch {
        resolve('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1280&auto=format&fit=crop&q=80');
      }
    };

    video.onerror = () => {
      resolve('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1280&auto=format&fit=crop&q=80');
    };
  });
}
