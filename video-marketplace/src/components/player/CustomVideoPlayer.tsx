import React, { useState, useRef, useEffect } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  RotateCcw,
  RotateCw,
  Settings,
  Tv,
  PictureInPicture,
} from 'lucide-react';
import { formatDuration } from '../../lib/utils';

interface CustomVideoPlayerProps {
  src: string;
  poster?: string;
  title?: string;
  autoPlay?: boolean;
  onEnded?: () => void;
  isTheater?: boolean;
  onToggleTheater?: () => void;
}

export const CustomVideoPlayer: React.FC<CustomVideoPlayerProps> = ({
  src,
  poster,
  title,
  autoPlay = false,
  onEnded,
  isTheater = false,
  onToggleTheater,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [isBuffering, setIsBuffering] = useState(false);
  const [hoverTime, setHoverTime] = useState<number | null>(null);
  const [hoverPosition, setHoverPosition] = useState(0);

  // Play / Pause
  const togglePlay = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play();
      setIsPlaying(true);
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  // Time update
  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    setCurrentTime(videoRef.current.currentTime);
  };

  // Duration loaded
  const handleLoadedMetadata = () => {
    if (!videoRef.current) return;
    setDuration(videoRef.current.duration);
  };

  // Seek
  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!videoRef.current) return;
    const time = parseFloat(e.target.value);
    videoRef.current.currentTime = time;
    setCurrentTime(time);
  };

  // Skip relative
  const skip = (seconds: number) => {
    if (!videoRef.current) return;
    videoRef.current.currentTime = Math.min(
      Math.max(0, videoRef.current.currentTime + seconds),
      duration
    );
  };

  // Volume
  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (videoRef.current) {
      videoRef.current.volume = val;
      videoRef.current.muted = val === 0;
      setIsMuted(val === 0);
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    const nextMute = !isMuted;
    setIsMuted(nextMute);
    videoRef.current.muted = nextMute;
    if (!nextMute && volume === 0) {
      setVolume(0.5);
      videoRef.current.volume = 0.5;
    }
  };

  // Speed
  const handleSpeedChange = (speed: number) => {
    setPlaybackSpeed(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
    setShowSpeedMenu(false);
  };

  // Fullscreen
  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  // PiP
  const togglePiP = async () => {
    if (!videoRef.current) return;
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else {
        await videoRef.current.requestPictureInPicture();
      }
    } catch (err) {
      console.warn('PiP error:', err);
    }
  };

  // Scrubber Hover preview calculation
  const handleScrubberMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const pos = (e.clientX - rect.left) / rect.width;
    const clampedPos = Math.max(0, Math.min(1, pos));
    setHoverPosition(e.clientX - rect.left);
    setHoverTime(clampedPos * duration);
  };

  // Auto-hide controls
  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    if (isPlaying) {
      controlsTimeoutRef.current = setTimeout(() => {
        setShowControls(false);
        setShowSpeedMenu(false);
      }, 2500);
    }
  };

  // Keyboard hotkeys
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in an input/textarea
      const tag = (e.target as HTMLElement).tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      } else if (e.code === 'KeyF') {
        e.preventDefault();
        toggleFullscreen();
      } else if (e.code === 'KeyM') {
        e.preventDefault();
        toggleMute();
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        skip(-5);
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        skip(5);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, isMuted, duration]);

  // Fullscreen change listener
  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  const progressPercent = duration ? (currentTime / duration) * 100 : 0;

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => isPlaying && setShowControls(false)}
      className={`relative w-full bg-black overflow-hidden select-none group transition-all duration-300 rounded-2xl border border-white/10 shadow-2xl ${
        isTheater ? 'aspect-[21/9] max-h-[80vh]' : 'aspect-video'
      }`}
    >
      {/* Video Element */}
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        autoPlay={autoPlay}
        playsInline
        onClick={togglePlay}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onWaiting={() => setIsBuffering(true)}
        onPlaying={() => setIsBuffering(false)}
        onEnded={() => {
          setIsPlaying(false);
          if (onEnded) onEnded();
        }}
        className="w-full h-full object-contain cursor-pointer"
      />

      {/* Buffering Spinner */}
      {isBuffering && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none bg-black/40">
          <div className="w-12 h-12 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin"></div>
        </div>
      )}

      {/* Center Big Play Button overlay if paused */}
      {!isPlaying && !isBuffering && (
        <div
          onClick={togglePlay}
          className="absolute inset-0 flex items-center justify-center cursor-pointer bg-black/25 group-hover:bg-black/40 transition-colors"
        >
          <div className="w-20 h-20 rounded-full bg-primary-600/90 text-white flex items-center justify-center pl-1 shadow-lg backdrop-blur-md transform transition-all duration-200 group-hover:scale-110 hover:bg-primary-500">
            <Play className="w-9 h-9 fill-current" />
          </div>
        </div>
      )}

      {/* Overlay Controls */}
      <div
        className={`absolute inset-0 flex flex-col justify-between p-4 pointer-events-none transition-opacity duration-300 bg-gradient-to-t from-black/90 via-black/20 to-black/40 ${
          showControls || !isPlaying ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {/* Top bar: Title info */}
        <div className="flex items-center justify-between text-white drop-shadow pointer-events-auto">
          {title && (
            <h3 className="text-sm md:text-base font-medium truncate max-w-[70%]">
              {title}
            </h3>
          )}
        </div>

        {/* Bottom controls bar */}
        <div className="space-y-2 pointer-events-auto">
          {/* Custom Timeline Scrubber */}
          <div
            className="relative w-full py-2 cursor-pointer group/scrubber"
            onMouseMove={handleScrubberMouseMove}
            onMouseLeave={() => setHoverTime(null)}
          >
            {/* Hover timestamp tooltip */}
            {hoverTime !== null && (
              <div
                style={{ left: `${hoverPosition}px` }}
                className="absolute -top-7 transform -translate-x-1/2 bg-gray-900/95 text-white text-xs font-mono px-2 py-0.5 rounded shadow border border-white/10 pointer-events-none"
              >
                {formatDuration(hoverTime)}
              </div>
            )}

            {/* Scrubber Track */}
            <div className="relative w-full h-1.5 bg-white/20 rounded-full overflow-hidden transition-all duration-150 group-hover/scrubber:h-2.5">
              {/* Buffer track */}
              <div className="absolute top-0 left-0 bottom-0 bg-white/30 rounded-full w-full opacity-50"></div>
              {/* Progress track */}
              <div
                style={{ width: `${progressPercent}%` }}
                className="absolute top-0 left-0 bottom-0 bg-gradient-to-r from-primary-500 to-brand-rose rounded-full transition-all duration-75"
              ></div>
            </div>

            {/* Hidden Input range for accessibility and scrub dragging */}
            <input
              type="range"
              min={0}
              max={duration || 100}
              step={0.1}
              value={currentTime}
              onChange={handleSeek}
              className="absolute inset-0 w-full opacity-0 cursor-pointer"
            />
          </div>

          {/* Controls row */}
          <div className="flex items-center justify-between text-white text-sm">
            {/* Left group: Play, Skip, Volume, Time */}
            <div className="flex items-center space-x-3">
              <button
                onClick={togglePlay}
                className="p-1.5 rounded-lg hover:bg-white/15 transition-colors focus:outline-none"
                title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
              >
                {isPlaying ? (
                  <Pause className="w-5 h-5 fill-current" />
                ) : (
                  <Play className="w-5 h-5 fill-current" />
                )}
              </button>

              <button
                onClick={() => skip(-10)}
                className="p-1.5 rounded-lg hover:bg-white/15 transition-colors hidden sm:block"
                title="Rewind 10s (Left Arrow)"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              <button
                onClick={() => skip(10)}
                className="p-1.5 rounded-lg hover:bg-white/15 transition-colors hidden sm:block"
                title="Forward 10s (Right Arrow)"
              >
                <RotateCw className="w-4 h-4" />
              </button>

              {/* Volume Slider */}
              <div className="flex items-center space-x-1 group/vol">
                <button
                  onClick={toggleMute}
                  className="p-1.5 rounded-lg hover:bg-white/15 transition-colors"
                  title="Mute (M)"
                >
                  {isMuted || volume === 0 ? (
                    <VolumeX className="w-5 h-5 text-red-400" />
                  ) : (
                    <Volume2 className="w-5 h-5" />
                  )}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={isMuted ? 0 : volume}
                  onChange={handleVolumeChange}
                  className="w-0 group-hover/vol:w-16 transition-all duration-200 h-1 bg-white/30 rounded-lg cursor-pointer appearance-none accent-primary-500"
                />
              </div>

              {/* Time display */}
              <div className="text-xs font-mono text-gray-300 pl-1">
                <span>{formatDuration(currentTime)}</span>
                <span className="mx-1 text-gray-500">/</span>
                <span>{formatDuration(duration)}</span>
              </div>
            </div>

            {/* Right group: Speed, PiP, Theater, Fullscreen */}
            <div className="flex items-center space-x-2 relative">
              {/* Playback speed selector */}
              <div className="relative">
                <button
                  onClick={() => setShowSpeedMenu(!showSpeedMenu)}
                  className="px-2 py-1 text-xs font-semibold rounded-md hover:bg-white/15 transition-colors flex items-center space-x-1"
                  title="Playback Speed"
                >
                  <span>{playbackSpeed}x</span>
                  <Settings className="w-3.5 h-3.5" />
                </button>

                {showSpeedMenu && (
                  <div className="absolute right-0 bottom-full mb-2 w-28 bg-gray-900/95 border border-white/10 rounded-xl shadow-xl backdrop-blur-md p-1 z-30 text-xs">
                    <div className="px-2 py-1 text-[10px] uppercase text-gray-400 font-bold border-b border-white/10">
                      Speed
                    </div>
                    {[0.5, 0.75, 1, 1.25, 1.5, 2].map(speed => (
                      <button
                        key={speed}
                        onClick={() => handleSpeedChange(speed)}
                        className={`w-full text-left px-2 py-1.5 rounded-lg flex items-center justify-between hover:bg-primary-600/30 transition-colors ${
                          playbackSpeed === speed ? 'text-primary-400 font-bold' : 'text-gray-300'
                        }`}
                      >
                        <span>{speed === 1 ? 'Normal (1x)' : `${speed}x`}</span>
                        {playbackSpeed === speed && <span className="text-primary-400">•</span>}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* PiP */}
              <button
                onClick={togglePiP}
                className="p-1.5 rounded-lg hover:bg-white/15 transition-colors hidden sm:block"
                title="Picture in Picture"
              >
                <PictureInPicture className="w-4 h-4" />
              </button>

              {/* Theater Mode */}
              {onToggleTheater && (
                <button
                  onClick={onToggleTheater}
                  className={`p-1.5 rounded-lg hover:bg-white/15 transition-colors hidden md:block ${
                    isTheater ? 'text-primary-400' : 'text-white'
                  }`}
                  title={isTheater ? 'Default view' : 'Theater mode'}
                >
                  <Tv className="w-4 h-4" />
                </button>
              )}

              {/* Fullscreen */}
              <button
                onClick={toggleFullscreen}
                className="p-1.5 rounded-lg hover:bg-white/15 transition-colors"
                title="Fullscreen (F)"
              >
                {isFullscreen ? (
                  <Minimize className="w-5 h-5" />
                ) : (
                  <Maximize className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
