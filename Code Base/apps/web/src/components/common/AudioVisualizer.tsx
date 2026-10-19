import React, { useEffect, useState } from 'react';
import { Mic, Volume2 } from 'lucide-react';

interface AudioVisualizerProps {
  isRecording: boolean;
  durationSeconds?: number;
  maxDurationSeconds?: number;
  barCount?: number;
  className?: string;
  onTimeout?: () => void;
}

/**
 * AudioVisualizer Component
 * 
 * Design & Clinical Intent:
 * In a noisy hospital waiting room or rural primary health centre (PHC), patients often speak
 * too quietly or hesitate because they cannot tell whether the kiosk is listening.
 * 
 * This visualizer provides immediate visual feedback with animated waveform bars that
 * reflect simulated acoustic energy levels. It reassures the patient that their native dialect
 * (e.g., Sambalpuri, Desia Odia, or rural Hindi) is being captured faithfully.
 */
export const AudioVisualizer: React.FC<AudioVisualizerProps> = ({
  isRecording,
  durationSeconds = 0,
  maxDurationSeconds = 30,
  barCount = 24,
  className = '',
  onTimeout,
}) => {
  // Simulated bar amplitudes for speech fluctuations
  const [amplitudes, setAmplitudes] = useState<number[]>(
    Array(barCount).fill(15)
  );

  useEffect(() => {
    if (!isRecording) {
      setAmplitudes(Array(barCount).fill(10));
      return;
    }

    const interval = setInterval(() => {
      setAmplitudes(
        Array.from({ length: barCount }, () => Math.floor(Math.random() * 70) + 15)
      );
    }, 110);

    return () => clearInterval(interval);
  }, [isRecording, barCount]);

  // Format seconds into MM:SS
  const formatTime = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progressPercent = Math.min(100, (durationSeconds / maxDurationSeconds) * 100);

  return (
    <div
      className={`flex flex-col items-center justify-center p-4 rounded-2xl bg-neutral-900/60 border border-teal-500/30 backdrop-blur-md shadow-[0_8px_32px_rgba(13,148,136,0.15)] ${className}`}
    >
      {/* Waveform Bar Container */}
      <div className="flex items-center justify-center gap-1.5 h-16 w-full max-w-sm px-4">
        {amplitudes.map((amp, index) => (
          <div
            key={index}
            className={`w-1.5 rounded-full transition-all duration-100 ${
              isRecording
                ? 'bg-gradient-to-t from-teal-500 via-cyan-400 to-emerald-300 shadow-[0_0_8px_rgba(20,184,166,0.4)]'
                : 'bg-neutral-700/60'
            }`}
            style={{
              height: isRecording ? `${amp}%` : '12%',
              opacity: isRecording ? 0.7 + (amp / 100) * 0.3 : 0.4,
            }}
          />
        ))}
      </div>

      {/* Recording Status & Countdown Timer */}
      <div className="flex items-center justify-between w-full max-w-xs mt-3 pt-3 border-t border-white/5 text-xs">
        <div className="flex items-center gap-2">
          <span
            className={`flex h-2.5 w-2.5 rounded-full ${
              isRecording ? 'bg-red-500 animate-pulse' : 'bg-neutral-600'
            }`}
          />
          <span className="font-medium text-neutral-300">
            {isRecording ? 'Listening (ଶୁଣୁଛି...)' : 'Mic Ready (ମାଇକ୍ ପ୍ରସ୍ତୁତ)'}
          </span>
        </div>

        <div className="flex items-center gap-2 font-mono text-neutral-400">
          <span>{formatTime(durationSeconds)}</span>
          <span className="text-neutral-600">/</span>
          <span>{formatTime(maxDurationSeconds)}</span>
        </div>
      </div>

      {/* Progress Bar towards Max 30s Cap */}
      {isRecording && (
        <div className="w-full max-w-xs bg-neutral-800 rounded-full h-1 mt-2.5 overflow-hidden">
          <div
            className="bg-gradient-to-r from-teal-500 to-cyan-400 h-full transition-all duration-300 rounded-full"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      )}
    </div>
  );
};

export default AudioVisualizer;
