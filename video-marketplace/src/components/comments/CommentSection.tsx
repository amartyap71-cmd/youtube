import React, { useState } from 'react';
import { MessageSquare, Send, Sparkles, SlidersHorizontal } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useVideos } from '../../context/VideoContext';
import { CommentItem } from './CommentItem';

interface CommentSectionProps {
  videoId: string;
}

export const CommentSection: React.FC<CommentSectionProps> = ({ videoId }) => {
  const { currentUser } = useAuth();
  const { getCommentsForVideo, addComment } = useVideos();
  const [commentText, setCommentText] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'top'>('top');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const comments = getCommentsForVideo(videoId);

  // Count total including replies
  let totalCommentsCount = comments.length;
  comments.forEach(c => {
    if (c.replies) totalCommentsCount += c.replies.length;
  });

  const sortedComments = [...comments].sort((a, b) => {
    if (sortBy === 'top') {
      return (b.likes_count || 0) - (a.likes_count || 0);
    }
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    setIsSubmitting(true);
    try {
      await addComment(videoId, commentText.trim());
      setCommentText('');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mt-8 pt-6 border-t border-surfaceBorder">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <MessageSquare className="w-5 h-5 text-primary-400" />
          <h3 className="text-lg font-bold text-white">
            {totalCommentsCount} Comments
          </h3>
        </div>

        {/* Sort selector */}
        <div className="flex items-center space-x-2 text-xs text-gray-400">
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <button
            onClick={() => setSortBy(sortBy === 'top' ? 'newest' : 'top')}
            className="hover:text-white font-medium bg-surface px-2.5 py-1 rounded-lg border border-white/5 transition-colors"
          >
            Sort by: <span className="text-primary-300 font-semibold">{sortBy === 'top' ? 'Top Comments' : 'Newest'}</span>
          </button>
        </div>
      </div>

      {/* New Comment Input Box */}
      <form onSubmit={handleSubmit} className="flex space-x-3 mb-8">
        <img
          src={currentUser?.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
          alt={currentUser?.full_name || 'User'}
          className="w-10 h-10 rounded-full object-cover border border-white/10 flex-shrink-0"
        />
        <div className="flex-1 flex flex-col space-y-2">
          <textarea
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="Add a comment or join the discussion..."
            rows={2}
            className="w-full bg-surface border border-surfaceBorder rounded-2xl px-4 py-2.5 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-primary-500/80 focus:ring-1 focus:ring-primary-500/30 resize-none transition-all"
          />
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-gray-500 flex items-center space-x-1">
              <Sparkles className="w-3 h-3 text-amber-400" />
              <span>Be respectful and supportive</span>
            </span>
            <button
              type="submit"
              disabled={!commentText.trim() || isSubmitting}
              className="flex items-center space-x-1.5 px-4 py-2 bg-gradient-to-r from-primary-600 to-indigo-600 hover:from-primary-500 hover:to-indigo-500 disabled:opacity-50 text-white rounded-xl text-xs font-semibold shadow-md shadow-primary-500/20 transition-all"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Comment</span>
            </button>
          </div>
        </div>
      </form>

      {/* Comments List */}
      <div className="space-y-1 divide-y divide-surfaceBorder/40">
        {sortedComments.length === 0 ? (
          <div className="text-center py-8 text-gray-500 text-sm">
            No comments yet. Be the first to share your thoughts!
          </div>
        ) : (
          sortedComments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              videoId={videoId}
            />
          ))
        )}
      </div>
    </div>
  );
};
