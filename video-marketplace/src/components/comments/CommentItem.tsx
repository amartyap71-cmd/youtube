import React, { useState } from 'react';
import { ThumbsUp, MessageSquare, Trash2, CornerDownRight, Send } from 'lucide-react';
import { Comment } from '../../types';
import { formatTimeAgo } from '../../lib/utils';
import { useAuth } from '../../context/AuthContext';
import { useVideos } from '../../context/VideoContext';

interface CommentItemProps {
  comment: Comment;
  videoId: string;
}

export const CommentItem: React.FC<CommentItemProps> = ({ comment, videoId }) => {
  const { currentUser } = useAuth();
  const { toggleLikeComment, deleteComment, addComment } = useVideos();
  const [showReplyBox, setShowReplyBox] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [isSubmittingReply, setIsSubmittingReply] = useState(false);

  const isAuthor = currentUser && (currentUser.id === comment.user_id || currentUser.id === comment.user?.id);

  const handleReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;

    setIsSubmittingReply(true);
    try {
      await addComment(videoId, replyText.trim(), comment.id);
      setReplyText('');
      setShowReplyBox(false);
    } finally {
      setIsSubmittingReply(false);
    }
  };

  return (
    <div className="flex space-x-3 group/comment py-3">
      {/* Avatar */}
      <img
        src={comment.user?.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
        alt={comment.user?.full_name || 'User'}
        className="w-9 h-9 rounded-full object-cover border border-white/10 flex-shrink-0"
      />

      {/* Main Comment Body */}
      <div className="flex-1 min-w-0">
        {/* Author Header */}
        <div className="flex items-center space-x-2">
          <span className="text-xs font-semibold text-gray-200">
            {comment.user?.full_name || 'StreamVibe User'}
          </span>
          <span className="text-[11px] text-gray-500">
            {formatTimeAgo(comment.created_at)}
          </span>
        </div>

        {/* Content */}
        <p className="text-sm text-gray-300 mt-1 whitespace-pre-line leading-relaxed">
          {comment.content}
        </p>

        {/* Actions: Like, Reply, Delete */}
        <div className="flex items-center space-x-4 mt-2 text-xs text-gray-400">
          <button
            onClick={() => toggleLikeComment(comment.id, videoId)}
            className={`flex items-center space-x-1.5 hover:text-white transition-colors ${
              comment.is_liked ? 'text-primary-400 font-semibold' : ''
            }`}
          >
            <ThumbsUp className={`w-3.5 h-3.5 ${comment.is_liked ? 'fill-current' : ''}`} />
            <span>{comment.likes_count > 0 ? comment.likes_count : ''}</span>
          </button>

          <button
            onClick={() => setShowReplyBox(!showReplyBox)}
            className="flex items-center space-x-1 hover:text-white transition-colors"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Reply</span>
          </button>

          {isAuthor && (
            <button
              onClick={() => deleteComment(comment.id, videoId)}
              className="flex items-center space-x-1 text-gray-500 hover:text-red-400 transition-colors opacity-0 group-hover/comment:opacity-100"
              title="Delete comment"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Reply Input Box */}
        {showReplyBox && (
          <form onSubmit={handleReplySubmit} className="mt-3 flex items-start space-x-2 animate-fade-in">
            <CornerDownRight className="w-4 h-4 text-gray-500 mt-2 flex-shrink-0" />
            <div className="flex-1 relative">
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder={`Reply to ${comment.user?.full_name || 'user'}...`}
                className="w-full bg-surface border border-surfaceBorder rounded-xl px-3 py-2 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-primary-500"
                autoFocus
              />
            </div>
            <button
              type="submit"
              disabled={!replyText.trim() || isSubmittingReply}
              className="px-3 py-2 bg-primary-600 hover:bg-primary-500 disabled:opacity-50 text-white rounded-xl text-xs font-semibold transition-colors flex items-center space-x-1"
            >
              <Send className="w-3 h-3" />
            </button>
          </form>
        )}

        {/* Nested Replies List */}
        {comment.replies && comment.replies.length > 0 && (
          <div className="mt-3 pl-4 border-l-2 border-surfaceBorder space-y-2">
            {comment.replies.map((reply) => (
              <div key={reply.id} className="flex space-x-2.5 py-1.5 group/reply">
                <img
                  src={reply.user?.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                  alt={reply.user?.full_name || 'User'}
                  className="w-7 h-7 rounded-full object-cover border border-white/10 flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-semibold text-gray-200">
                      {reply.user?.full_name || 'User'}
                    </span>
                    <span className="text-[10px] text-gray-500">
                      {formatTimeAgo(reply.created_at)}
                    </span>
                  </div>
                  <p className="text-xs text-gray-300 mt-0.5">
                    {reply.content}
                  </p>
                  <div className="flex items-center space-x-3 mt-1.5 text-[11px] text-gray-400">
                    <button
                      onClick={() => toggleLikeComment(reply.id, videoId)}
                      className={`flex items-center space-x-1 hover:text-white transition-colors ${
                        reply.is_liked ? 'text-primary-400 font-semibold' : ''
                      }`}
                    >
                      <ThumbsUp className={`w-3 h-3 ${reply.is_liked ? 'fill-current' : ''}`} />
                      <span>{reply.likes_count > 0 ? reply.likes_count : ''}</span>
                    </button>
                    {currentUser && (currentUser.id === reply.user_id || currentUser.id === reply.user?.id) && (
                      <button
                        onClick={() => deleteComment(reply.id, videoId)}
                        className="text-gray-500 hover:text-red-400 opacity-0 group-hover/reply:opacity-100 transition-opacity"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
