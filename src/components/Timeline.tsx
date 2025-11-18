import React, { useRef, useState } from 'react';
import { useStore } from '../store/useStore';
import {
  Play,
  Pause,
  SkipBack,
  Circle as CircleIcon,
  Repeat,
} from 'lucide-react';
import { AnimationEngine } from '../engine/AnimationEngine';
import { Keyframe } from '../types';

export const Timeline: React.FC = () => {
  const {
    animationState,
    animationTracks,
    objects,
    selectedObjectIds,
    updateAnimationState,
    updateAnimationTrack,
    addAnimationTrack,
  } = useStore();

  const timelineRef = useRef<HTMLDivElement>(null);
  const [isDraggingPlayhead, setIsDraggingPlayhead] = useState(false);

  const handlePlayPause = () => {
    updateAnimationState({ isPlaying: !animationState.isPlaying });
  };

  const handleStop = () => {
    updateAnimationState({ isPlaying: false, currentTime: 0 });
  };

  const handleToggleLoop = () => {
    updateAnimationState({ loop: !animationState.loop });
  };

  const handleTimelineClick = (e: React.MouseEvent) => {
    if (!timelineRef.current) return;
    const rect = timelineRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const time = (x / rect.width) * animationState.duration;
    updateAnimationState({ currentTime: Math.max(0, Math.min(time, animationState.duration)) });
  };

  const handlePlayheadDrag = (e: React.MouseEvent) => {
    if (!isDraggingPlayhead || !timelineRef.current) return;
    const rect = timelineRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const time = (x / rect.width) * animationState.duration;
    updateAnimationState({ currentTime: Math.max(0, Math.min(time, animationState.duration)) });
  };

  const handleAddKeyframe = (trackId: string) => {
    const track = animationTracks.find((t) => t.id === trackId);
    if (!track) return;

    const obj = objects.find((o) => o.id === track.objectId);
    if (!obj) return;

    const newKeyframe: Keyframe = {
      id: `kf_${Date.now()}_${Math.random()}`,
      time: animationState.currentTime,
      position: { ...obj.position },
      rotation: obj.rotation,
    };

    const updatedTrack = AnimationEngine.addKeyframe(track, newKeyframe);
    updateAnimationTrack(track.id, { keyframes: updatedTrack.keyframes });
  };

  const handleCreateTrack = (objectId: string) => {
    const track = AnimationEngine.createTrack(objectId);
    addAnimationTrack(track);
  };

  const playheadPosition = (animationState.currentTime / animationState.duration) * 100;

  return (
    <div className="panel h-64 flex flex-col">
      {/* Controls */}
      <div className="panel-header flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button onClick={handleStop} className="btn-icon" title="Stop">
            <SkipBack size={18} />
          </button>
          <button onClick={handlePlayPause} className="btn-icon" title="Play/Pause">
            {animationState.isPlaying ? <Pause size={18} /> : <Play size={18} />}
          </button>
          <button
            onClick={handleToggleLoop}
            className={`btn-icon ${animationState.loop ? 'text-accent-primary' : ''}`}
            title="Loop"
          >
            <Repeat size={18} />
          </button>

          <div className="ml-4 text-xs text-gray-400">
            {animationState.currentTime.toFixed(2)}s / {animationState.duration.toFixed(2)}s
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <label className="flex items-center gap-2">
            <span className="text-gray-400">Physics Blend:</span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={animationState.physicsBlend}
              onChange={(e) =>
                updateAnimationState({ physicsBlend: parseFloat(e.target.value) })
              }
              className="w-24"
            />
            <span className="text-gray-300 w-12">
              {Math.round(animationState.physicsBlend * 100)}%
            </span>
          </label>

          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={animationState.physicsEnabled}
              onChange={(e) =>
                updateAnimationState({ physicsEnabled: e.target.checked })
              }
            />
            <span className="text-gray-400">Physics</span>
          </label>
        </div>
      </div>

      {/* Timeline tracks */}
      <div className="flex-1 overflow-y-auto scrollbar-custom">
        {selectedObjectIds.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-500 text-sm">
            Select an object to edit its animation
          </div>
        ) : (
          selectedObjectIds.map((objectId) => {
            const obj = objects.find((o) => o.id === objectId);
            const track = animationTracks.find((t) => t.objectId === objectId);

            if (!obj) return null;

            return (
              <div key={objectId} className="border-b border-dark-border">
                <div className="flex items-center px-4 py-2 bg-dark-elevated">
                  <div className="flex-1 text-sm text-gray-300">{obj.name}</div>
                  {!track && (
                    <button
                      onClick={() => handleCreateTrack(objectId)}
                      className="btn-secondary text-xs"
                    >
                      Add Track
                    </button>
                  )}
                  {track && (
                    <button
                      onClick={() => handleAddKeyframe(track.id)}
                      className="btn-secondary text-xs flex items-center gap-1"
                    >
                      <CircleIcon size={12} />
                      Keyframe
                    </button>
                  )}
                </div>

                {track && (
                  <div className="relative h-12 bg-dark-surface">
                    {/* Keyframe markers */}
                    {track.keyframes.map((kf) => {
                      const position = (kf.time / animationState.duration) * 100;
                      return (
                        <div
                          key={kf.id}
                          className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-accent-primary rounded-sm cursor-pointer hover:scale-125 transition-transform"
                          style={{ left: `${position}%` }}
                          title={`${kf.time.toFixed(2)}s`}
                        />
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Timeline ruler */}
      <div
        ref={timelineRef}
        className="relative h-8 bg-dark-elevated border-t border-dark-border cursor-pointer"
        onClick={handleTimelineClick}
        onMouseMove={handlePlayheadDrag}
        onMouseUp={() => setIsDraggingPlayhead(false)}
        onMouseLeave={() => setIsDraggingPlayhead(false)}
      >
        {/* Time markers */}
        {Array.from({ length: 11 }).map((_, i) => {
          const time = (i / 10) * animationState.duration;
          return (
            <div
              key={i}
              className="absolute top-0 h-full flex items-center"
              style={{ left: `${i * 10}%` }}
            >
              <div className="w-px h-2 bg-gray-600" />
              <div className="ml-1 text-xs text-gray-500">{time.toFixed(1)}s</div>
            </div>
          );
        })}

        {/* Playhead */}
        <div
          className="absolute top-0 w-0.5 h-full bg-accent-primary cursor-ew-resize z-10"
          style={{ left: `${playheadPosition}%` }}
          onMouseDown={(e) => {
            e.stopPropagation();
            setIsDraggingPlayhead(true);
          }}
        >
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3 h-3 bg-accent-primary rotate-45" />
        </div>
      </div>
    </div>
  );
};
