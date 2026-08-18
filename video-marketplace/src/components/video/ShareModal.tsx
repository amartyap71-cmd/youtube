import React, { useState } from 'react';
import { X, Copy, Check, Share2 } from 'lucide-react';

interface ShareModalProps {
  title: string;
  url: string;
  onClose: () => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({ title, url, onClose }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-card border border-surfaceBorder rounded-2xl p-6 max-w-md w-full shadow-2xl animate-scale-up">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-primary-600/20 text-primary-400 flex items-center justify-center">
              <Share2 className="w-4 h-4" />
            </div>
            <h3 className="text-lg font-bold text-white">Share Video</h3>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-surface"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-gray-300 mb-4 line-clamp-1 font-medium">
          {title}
        </p>

        {/* Link Copy Box */}
        <div className="flex items-center space-x-2 bg-surface rounded-xl p-2 border border-surfaceBorder mb-6">
          <input
            type="text"
            readOnly
            value={url}
            className="bg-transparent text-gray-300 text-xs flex-1 outline-none px-2 select-all font-mono"
          />
          <button
            onClick={handleCopy}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              copied
                ? 'bg-emerald-600 text-white'
                : 'bg-primary-600 hover:bg-primary-500 text-white'
            }`}
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>

        {/* Quick Social Shares */}
        <div className="flex items-center justify-center space-x-3 pt-2 border-t border-surfaceBorder">
          <a
            href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`}
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2 rounded-xl bg-surface hover:bg-white/10 text-xs font-semibold text-gray-200 transition-colors"
          >
            Twitter / X
          </a>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`}
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2 rounded-xl bg-surface hover:bg-white/10 text-xs font-semibold text-emerald-400 transition-colors"
          >
            WhatsApp
          </a>
          <a
            href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2 rounded-xl bg-surface hover:bg-white/10 text-xs font-semibold text-blue-400 transition-colors"
          >
            LinkedIn
          </a>
        </div>
      </div>
    </div>
  );
};
