import React, { useEffect, useState } from 'react';
import { Mic } from 'lucide-react';

interface AudioVisualizerProps {
  isRecording: boolean;
  durationSeconds?: number;
  maxDurationSeconds?: number;
  barCount?: number;
  className?: string;
  onTimeout?: () => void;
  statusText?: string;
}

/**
 * Clean, Friendly Real-Time Waveform Biofeedback (Light Mode Kiosk)
 */
export const AudioVisualizer: React.FC<AudioVisualizerProps> = ({
  isRecording,
  durationSeconds = 0,
  maxDurationSeconds = 30,
  barCount = 20,
  className = '',
  onTimeout,
  statusText,
}) => {
  const [amplitudes, setAmplitudes] = useState<number[]>(
    Array(barCount).fill(12)
  );

  useEffect(() => {
    if (!isRecording) {
      setAmplitudes(Array(barCount).fill(10));
      return;
    }

    const interval = setInterval(() => {
      setAmplitudes(
        Array.from({ length: barCount }, () => Math.floor(Math.random() * 75) + 15)
      );
    }, 110);

    return () => clearInterval(interval);
  }, [isRecording, barCount]);

  const formatTime = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progressPercent = Math.min(100, (durationSeconds / maxDurationSeconds) * 100);

  return (
    <div
      className={`flex flex-col items-center justify-center p-5 rounded-3xl bg-white border border-slate-200/90 shadow-sm ${className}`}
    >
      {/* Waveform Bar Container */}
      <div className="flex items-center justify-center gap-1.5 h-16 w-full max-w-sm px-4">
        {amplitudes.map((amp, index) => (
          <div
            key={index}
            className={`w-2 rounded-full transition-all duration-100 ${
              isRecording
                ? 'bg-gradient-to-t from-teal-600 to-emerald-400 shadow-xs'
                : 'bg-slate-200'
            }`}
            style={{
              height: isRecording ? `${amp}%` : '14%',
              opacity: isRecording ? 0.8 + (amp / 100) * 0.2 : 0.5,
            }}
          />
        ))}
      </div>

      {/* Recording Status & Countdown Timer */}
      <div className="flex items-center justify-between w-full max-w-xs mt-3 pt-3 border-t border-slate-100 text-xs">
        <div className="flex items-center gap-2">
          <span
            className={`flex h-2.5 w-2.5 rounded-full ${
              isRecording ? 'bg-red-500 animate-pulse' : 'bg-slate-400'
            }`}
          />
          <span className="font-bold text-slate-700">
            {statusText || (isRecording ? 'Listening...' : 'Ready')}
          </span>
        </div>

        <div className="flex items-center gap-1 font-mono font-bold text-slate-500">
          <span>{formatTime(durationSeconds)}</span>
          <span className="text-slate-300">/</span>
          <span>{formatTime(maxDurationSeconds)}</span>
        </div>
      </div>

      {/* Progress Bar towards Max 30s Cap */}
      {isRecording && (
        <div className="w-full max-w-xs bg-slate-100 rounded-full h-1.5 mt-2.5 overflow-hidden">
          <div
            className="bg-teal-600 h-full transition-all duration-300 rounded-full"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      )}
    </div>
  );
};

export default AudioVisualizer;
