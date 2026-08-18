import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Trash2,
  Edit,
  ExternalLink,
  Eye,
  ThumbsUp,
  MessageSquare,
  Check,
  X,
  Plus,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useVideos } from '../../context/VideoContext';
import { formatDuration, formatViews, formatTimeAgo } from '../../lib/utils';
import { Video } from '../../types';

interface VideoManagerProps {
  onNewUpload: () => void;
}

export const VideoManager: React.FC<VideoManagerProps> = ({ onNewUpload }) => {
  const { currentUser } = useAuth();
  const { videos, deleteVideo, updateVideo } = useVideos();
  const [editingVideo, setEditingVideo] = useState<Video | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Filter videos belonging to current user (or show all videos in demo mode for flexibility)
  const creatorVideos = videos.filter(
    v => v.user_id === currentUser?.id || v.user?.id === currentUser?.id || v.user?.username === currentUser?.username
  );

  const displayedVideos = creatorVideos.length > 0 ? creatorVideos : videos.slice(0, 4);

  const startEdit = (video: Video) => {
    setEditingVideo(video);
    setEditTitle(video.title);
    setEditDescription(video.description);
  };

  const saveEdit = async () => {
    if (!editingVideo) return;
    await updateVideo(editingVideo.id, {
      title: editTitle.trim(),
      description: editDescription.trim(),
    });
    setEditingVideo(null);
  };

  return (
    <div className="space-y-6">
      {/* Header with quick stats & action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-white">Your Uploaded Videos</h3>
          <p className="text-xs text-gray-400">
            Manage your published content, edit details, and monitor engagement
          </p>
        </div>
        <button
          onClick={onNewUpload}
          className="flex items-center space-x-2 px-4 py-2.5 bg-gradient-to-r from-primary-600 to-indigo-600 hover:from-primary-500 hover:to-indigo-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-primary-500/20 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Upload New Video</span>
        </button>
      </div>

      {/* Videos Table */}
      <div className="bg-card border border-surfaceBorder rounded-3xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface/80 text-gray-400 border-b border-surfaceBorder font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-4 px-6">Video</th>
                <th className="py-4 px-4">Category</th>
                <th className="py-4 px-4">Date</th>
                <th className="py-4 px-4">Views</th>
                <th className="py-4 px-4">Likes</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surfaceBorder/50">
              {displayedVideos.map((video) => (
                <tr key={video.id} className="hover:bg-surface/40 transition-colors group">
                  {/* Video Thumbnail & Title */}
                  <td className="py-4 px-6">
                    <div className="flex items-center space-x-3 min-w-[240px]">
                      <div className="relative w-24 aspect-video rounded-xl overflow-hidden bg-black flex-shrink-0">
                        <img
                          src={video.thumbnail_url}
                          alt={video.title}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute bottom-1 right-1 bg-black/80 text-[10px] font-mono px-1 rounded text-white">
                          {formatDuration(video.duration)}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-gray-100 line-clamp-1 group-hover:text-primary-300 transition-colors">
                          {video.title}
                        </p>
                        <p className="text-gray-500 text-[11px] line-clamp-1 mt-0.5">
                          {video.description}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Category */}
                  <td className="py-4 px-4">
                    <span className="px-2.5 py-1 bg-primary-600/10 text-primary-400 border border-primary-500/20 rounded-lg text-[11px] font-medium whitespace-nowrap">
                      {video.category}
                    </span>
                  </td>

                  {/* Upload Date */}
                  <td className="py-4 px-4 text-gray-400 whitespace-nowrap">
                    {formatTimeAgo(video.created_at)}
                  </td>

                  {/* Views */}
                  <td className="py-4 px-4 text-gray-300 font-medium whitespace-nowrap">
                    <div className="flex items-center space-x-1">
                      <Eye className="w-3.5 h-3.5 text-gray-500" />
                      <span>{formatViews(video.views_count)}</span>
                    </div>
                  </td>

                  {/* Likes */}
                  <td className="py-4 px-4 text-gray-300 font-medium whitespace-nowrap">
                    <div className="flex items-center space-x-1">
                      <ThumbsUp className="w-3.5 h-3.5 text-gray-500" />
                      <span>{formatViews(video.likes_count)}</span>
                    </div>
                  </td>

                  {/* Actions */}
                  <td className="py-4 px-6 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end space-x-2">
                      <Link
                        to={`/watch/${video.id}`}
                        className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-surface transition-colors"
                        title="Watch video"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </Link>

                      <button
                        onClick={() => startEdit(video)}
                        className="p-2 rounded-xl text-gray-400 hover:text-primary-400 hover:bg-surface transition-colors"
                        title="Edit video metadata"
                      >
                        <Edit className="w-4 h-4" />
                      </button>

                      {deleteConfirmId === video.id ? (
                        <div className="flex items-center space-x-1">
                          <button
                            onClick={() => deleteVideo(video.id)}
                            className="px-2 py-1 bg-red-600 text-white rounded-lg text-[11px] font-bold"
                          >
                            Confirm
                          </button>
                          <button
                            onClick={() => setDeleteConfirmId(null)}
                            className="p-1 text-gray-400 hover:text-white"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setDeleteConfirmId(video.id)}
                          className="p-2 rounded-xl text-gray-400 hover:text-red-400 hover:bg-surface transition-colors"
                          title="Delete video"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal */}
      {editingVideo && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-surfaceBorder rounded-3xl p-6 max-w-lg w-full shadow-2xl animate-scale-up space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Edit Video Details</h3>
              <button
                onClick={() => setEditingVideo(null)}
                className="text-gray-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full bg-surface border border-surfaceBorder rounded-xl px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-primary-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">
                  Description
                </label>
                <textarea
                  rows={4}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full bg-surface border border-surfaceBorder rounded-xl px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-primary-500 resize-none"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-3 pt-2">
              <button
                onClick={() => setEditingVideo(null)}
                className="px-4 py-2 bg-surface hover:bg-surfaceBorder text-gray-300 rounded-xl text-xs font-semibold transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={saveEdit}
                className="px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-xs font-semibold shadow transition-all"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
