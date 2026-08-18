import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UploadCloud,
  Film,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Tag,
  Eye,
  Layers,
  X,
  Play,
  RotateCw,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { CATEGORIES } from '../../lib/mockData';
import { useVideos } from '../../context/VideoContext';
import { formatFileSize, formatDuration } from '../../lib/utils';
import { extractThumbnailFromVideo } from '../../lib/supabase';

interface VideoUploaderProps {
  onSuccess?: () => void;
}

export const VideoUploader: React.FC<VideoUploaderProps> = ({ onSuccess }) => {
  const { uploadVideo } = useVideos();
  const navigate = useNavigate();

  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState<string>('');
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailPreviewUrl, setThumbnailPreviewUrl] = useState<string>('');
  const [videoDuration, setVideoDuration] = useState<number>(0);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(CATEGORIES[1]?.label || 'Tech & Code');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>(['creative', 'hd', 'stream']);

  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isPublishedSuccess, setIsPublishedSuccess] = useState(false);

  const videoInputRef = useRef<HTMLInputElement>(null);
  const thumbnailInputRef = useRef<HTMLInputElement>(null);

  // Handle Video file selection
  const handleVideoSelect = async (file: File) => {
    if (!file.type.startsWith('video/')) {
      setErrorMessage('Please select a valid video file (.mp4, .webm, .mov, etc.)');
      return;
    }
    setErrorMessage('');
    setVideoFile(file);

    const objectUrl = URL.createObjectURL(file);
    setVideoPreviewUrl(objectUrl);

    // Default title to filename if empty
    if (!title) {
      const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
      setTitle(cleanName.charAt(0).toUpperCase() + cleanName.slice(1));
    }

    // Extract video duration and auto thumbnail
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.src = objectUrl;
    video.onloadedmetadata = async () => {
      setVideoDuration(Math.round(video.duration));
      try {
        const thumbUrl = await extractThumbnailFromVideo(file);
        setThumbnailPreviewUrl(thumbUrl);
      } catch (e) {
        console.warn('Auto thumbnail extraction failed:', e);
      }
    };
  };

  // Handle Thumbnail selection
  const handleThumbnailSelect = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrorMessage('Please select an image file for the thumbnail');
      return;
    }
    setThumbnailFile(file);
    setThumbnailPreviewUrl(URL.createObjectURL(file));
  };

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const val = tagInput.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
      if (val && !tags.includes(val) && tags.length < 8) {
        setTags([...tags, val]);
        setTagInput('');
      }
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(t => t !== tagToRemove));
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMessage('Please enter a video title');
      return;
    }

    setIsUploading(true);
    setUploadProgress(10);
    setErrorMessage('');

    try {
      const createdVideo = await uploadVideo(
        {
          title: title.trim(),
          description: description.trim(),
          category,
          tags,
          videoFile: videoFile || undefined,
          videoUrl: videoPreviewUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
          thumbnailFile: thumbnailFile || undefined,
          thumbnailUrl: thumbnailPreviewUrl || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1280&auto=format&fit=crop&q=80',
          duration: videoDuration || 240,
        },
        (progress) => setUploadProgress(progress)
      );

      // Trigger Confetti!
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#6366f1', '#ec4899', '#3b82f6', '#10b981'],
      });

      setIsPublishedSuccess(true);
      setTimeout(() => {
        if (onSuccess) {
          onSuccess();
        } else {
          navigate(`/watch/${createdVideo.id}`);
        }
      }, 1500);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to upload video');
      setIsUploading(false);
    }
  };

  if (isPublishedSuccess) {
    return (
      <div className="p-12 text-center flex flex-col items-center justify-center space-y-4 bg-card rounded-3xl border border-emerald-500/30">
        <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center animate-bounce">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-bold text-white">Video Published Successfully!</h2>
        <p className="text-sm text-gray-400 max-w-md">
          Your video is now live on the main feed and available for everyone to watch, like, and comment on.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Left / Main Upload Form: 7 cols */}
      <div className="lg:col-span-7 space-y-6">
        {errorMessage && (
          <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center space-x-2.5 text-xs text-red-400">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Video File Dropzone */}
        {!videoFile ? (
          <div
            onClick={() => videoInputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (e.dataTransfer.files?.[0]) {
                handleVideoSelect(e.dataTransfer.files[0]);
              }
            }}
            className="border-2 border-dashed border-primary-500/30 hover:border-primary-500/80 bg-surface/40 hover:bg-surface/80 rounded-3xl p-8 sm:p-12 text-center cursor-pointer transition-all duration-300 group flex flex-col items-center justify-center space-y-4"
          >
            <div className="w-16 h-16 rounded-2xl bg-primary-600/20 text-primary-400 flex items-center justify-center group-hover:scale-110 transition-transform">
              <UploadCloud className="w-8 h-8" />
            </div>
            <div>
              <h4 className="text-base font-bold text-gray-100 group-hover:text-primary-300 transition-colors">
                Drag and drop your video file here
              </h4>
              <p className="text-xs text-gray-400 mt-1">
                Supports MP4, WebM, MOV, MKV (Up to 4K UHD)
              </p>
            </div>
            <button
              type="button"
              className="px-5 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-500 text-white text-xs font-semibold shadow-lg shadow-primary-600/25 transition-all"
            >
              Select File from Computer
            </button>
            <input
              ref={videoInputRef}
              type="file"
              accept="video/*"
              className="hidden"
              onChange={(e) => {
                if (e.target.files?.[0]) handleVideoSelect(e.target.files[0]);
              }}
            />
          </div>
        ) : (
          <div className="p-4 rounded-2xl bg-surface border border-surfaceBorder flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-primary-600/20 text-primary-400 flex items-center justify-center">
                <Film className="w-5 h-5" />
              </div>
              <div className="text-xs">
                <p className="font-semibold text-gray-200 truncate max-w-xs">{videoFile.name}</p>
                <p className="text-gray-400">
                  {formatFileSize(videoFile.size)} • {formatDuration(videoDuration)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setVideoFile(null);
                setVideoPreviewUrl('');
              }}
              className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10"
              title="Change video"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Upload Progress Bar (when uploading) */}
        {isUploading && (
          <div className="p-4 rounded-2xl bg-surface border border-primary-500/30 space-y-2">
            <div className="flex justify-between text-xs font-semibold text-gray-200">
              <span className="flex items-center space-x-1.5">
                <RotateCw className="w-3.5 h-3.5 text-primary-400 animate-spin" />
                <span>Uploading & Processing Video...</span>
              </span>
              <span className="text-primary-400">{uploadProgress}%</span>
            </div>
            <div className="w-full h-2 bg-black/40 rounded-full overflow-hidden">
              <div
                style={{ width: `${uploadProgress}%` }}
                className="h-full bg-gradient-to-r from-primary-500 to-pink-500 transition-all duration-200"
              />
            </div>
          </div>
        )}

        {/* Metadata Fields */}
        <form onSubmit={handlePublish} className="space-y-4">
          {/* Title */}
          <div>
            <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-1.5">
              Video Title <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Master React 19 in 30 Minutes"
              className="w-full bg-surface border border-surfaceBorder rounded-xl px-4 py-2.5 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-primary-500 transition-all"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-1.5">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tell viewers what your video is about, timestamps, links, etc..."
              className="w-full bg-surface border border-surfaceBorder rounded-xl px-4 py-2.5 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-primary-500 transition-all resize-none"
            />
          </div>

          {/* Category & Tags Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Category */}
            <div>
              <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-1.5 flex items-center space-x-1">
                <Layers className="w-3.5 h-3.5 text-primary-400" />
                <span>Category</span>
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-surface border border-surfaceBorder rounded-xl px-3 py-2.5 text-sm text-gray-100 focus:outline-none focus:border-primary-500 transition-all"
              >
                {CATEGORIES.filter(c => c.id !== 'all').map((cat) => (
                  <option key={cat.id} value={cat.label}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Custom Thumbnail Upload */}
            <div>
              <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-1.5 flex items-center space-x-1">
                <ImageIcon className="w-3.5 h-3.5 text-indigo-400" />
                <span>Custom Cover Thumbnail</span>
              </label>
              <div
                onClick={() => thumbnailInputRef.current?.click()}
                className="w-full bg-surface border border-surfaceBorder hover:border-primary-500/60 rounded-xl px-3 py-2 text-xs text-gray-400 flex items-center justify-between cursor-pointer transition-colors"
              >
                <span className="truncate">
                  {thumbnailFile ? thumbnailFile.name : 'Upload custom poster (or auto-frame)'}
                </span>
                <span className="px-2 py-1 bg-white/10 hover:bg-white/20 rounded-md text-white font-medium text-[11px]">
                  Browse
                </span>
              </div>
              <input
                ref={thumbnailInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.[0]) handleThumbnailSelect(e.target.files[0]);
                }}
              />
            </div>
          </div>

          {/* Tags Input */}
          <div>
            <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-1.5 flex items-center space-x-1">
              <Tag className="w-3.5 h-3.5 text-pink-400" />
              <span>Tags (Press Enter to add)</span>
            </label>
            <div className="flex flex-wrap gap-2 p-2 bg-surface border border-surfaceBorder rounded-xl min-h-[44px]">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-1 bg-primary-600/20 text-primary-300 border border-primary-500/30 rounded-lg text-xs flex items-center space-x-1"
                >
                  <span>#{tag}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    className="hover:text-white"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleAddTag}
                placeholder={tags.length === 0 ? "Add tags like 'react', 'tutorial'..." : ""}
                className="bg-transparent text-xs text-gray-200 outline-none flex-1 min-w-[120px]"
              />
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isUploading}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-primary-600 via-indigo-600 to-pink-600 hover:from-primary-500 hover:to-pink-500 disabled:opacity-50 text-white font-bold text-sm sm:text-base shadow-xl shadow-primary-500/25 transform hover:-translate-y-0.5 transition-all flex items-center justify-center space-x-2"
            >
              <Sparkles className="w-5 h-5" />
              <span>{isUploading ? 'Publishing Video...' : 'Publish to Feed'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Right / Live Preview Card: 5 cols */}
      <div className="lg:col-span-5 space-y-4">
        <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-gray-400">
          <Eye className="w-4 h-4 text-primary-400" />
          <span>Live Video Card Preview</span>
        </div>

        <div className="rounded-3xl bg-card border border-surfaceBorder overflow-hidden shadow-2xl p-4 space-y-3">
          {/* Thumbnail preview */}
          <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-black flex items-center justify-center">
            {thumbnailPreviewUrl || videoPreviewUrl ? (
              <img
                src={thumbnailPreviewUrl || videoPreviewUrl}
                alt="Preview"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="text-center text-gray-600 flex flex-col items-center">
                <Film className="w-10 h-10 mb-2 opacity-50" />
                <span className="text-xs">No video uploaded yet</span>
              </div>
            )}
            <div className="absolute bottom-2 right-2 bg-black/80 text-white text-[11px] font-mono px-2 py-0.5 rounded-md">
              {formatDuration(videoDuration || 180)}
            </div>
            <div className="absolute top-2 left-2 bg-primary-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
              {category}
            </div>
          </div>

          {/* Details */}
          <div>
            <h4 className="font-semibold text-sm text-gray-100 line-clamp-2">
              {title || 'Your Video Title will appear here'}
            </h4>
            <p className="text-xs text-gray-400 mt-1 line-clamp-2">
              {description || 'Your video description and summary will be presented here on the feed and watch page.'}
            </p>
          </div>

          {/* Tags */}
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {tags.map(t => (
                <span key={t} className="text-[10px] text-primary-400 bg-surface px-2 py-0.5 rounded-md">
                  #{t}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
