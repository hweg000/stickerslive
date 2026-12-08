import React, { useRef } from "react";

export interface VideoTrimBarProps {
  /** Length of the whole clip. */
  durationMs: number;
  /** Where the used fragment starts. */
  startMs: number;
  /** Length of the used fragment (follows the selected audio window). */
  windowMs: number;
  isBusy: boolean;
  onChangeStart: (startMs: number) => void;
  labels: {
    title: string;
    sliderAria: string;
  };
}

function formatSec(ms: number): string {
  return `${(ms / 1000).toFixed(1)}s`;
}

/** Picks which part of a video sticker is used when its sound comes from another file. */
export const VideoTrimBar: React.FC<VideoTrimBarProps> = ({
  durationMs,
  startMs,
  windowMs,
  isBusy,
  onChangeStart,
  labels
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const clipWindowMs = Math.max(0, Math.min(windowMs, durationMs));
  const maxStartMs = Math.max(0, durationMs - clipWindowMs);
  const start = Math.max(0, Math.min(Math.round(startMs), maxStartMs));
  const leftPct = durationMs > 0 ? (start / durationMs) * 100 : 0;
  const widthPct = durationMs > 0 ? (clipWindowMs / durationMs) * 100 : 100;

  const handleTrackPointer = (clientX: number) => {
    if (isBusy || !trackRef.current || durationMs <= 0) return;
    const rect = trackRef.current.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const next = Math.round(ratio * durationMs - clipWindowMs / 2);
    onChangeStart(Math.max(0, Math.min(maxStartMs, next)));
  };

  return (
    <div data-testid="video-trim-bar" className="stik-timeline-bar stik-video-trim-bar">
      <div className="stik-video-trim-head">
        <span className="stik-video-trim-title">{labels.title}</span>
        <span data-testid="video-trim-readout" className="stik-duration-pill">
          {formatSec(start)} – {formatSec(start + clipWindowMs)} / {formatSec(durationMs)}
        </span>
      </div>
      <div
        ref={trackRef}
        data-testid="video-trim-track"
        className="stik-waveform-track stik-video-track"
        onClick={(e) => handleTrackPointer(e.clientX)}
      >
        <div
          data-testid="video-trim-window"
          className="stik-trim-window"
          style={{ left: `${leftPct}%`, width: `${Math.max(4, widthPct)}%` }}
        />
      </div>
      {maxStartMs > 0 && (
        <input
          type="range"
          data-testid="video-trim-slider"
          aria-label={labels.sliderAria}
          className="stik-trim-slider"
          min={0}
          max={maxStartMs}
          step={1}
          value={start}
          disabled={isBusy}
          onChange={(e) => onChangeStart(Number(e.target.value))}
        />
      )}
    </div>
  );
};
