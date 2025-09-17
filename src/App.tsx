import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Plus, Minus, Coffee, Clock } from 'lucide-react';

function App() {
  const [breakLength, setBreakLength] = useState(5);
  const [sessionLength, setSessionLength] = useState(25);
  const [timeLeft, setTimeLeft] = useState(25 * 60); // in seconds
  const [isSession, setIsSession] = useState(true);
  const [isRunning, setIsRunning] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Format time as mm:ss
  const formatTime = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  // Timer effect
  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev === 0) {
            // Play beep sound
            if (audioRef.current) {
              audioRef.current.currentTime = 0;
              audioRef.current.play().catch(console.error);
            }
            
            // Switch between session and break
            setIsSession(prevIsSession => {
              const newIsSession = !prevIsSession;
              return newIsSession;
            });
            
            // Set new time based on current mode
            return isSession ? breakLength * 60 : sessionLength * 60;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, breakLength, sessionLength, isSession]);

  const handleStartStop = () => {
    setIsRunning(!isRunning);
  };

  const handleReset = () => {
    setIsRunning(false);
    setBreakLength(5);
    setSessionLength(25);
    setTimeLeft(25 * 60);
    setIsSession(true);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  };

  const adjustBreakLength = (increment: boolean) => {
    if (isRunning) return;
    setBreakLength(prev => {
      const newLength = increment ? prev + 1 : prev - 1;
      return Math.max(1, Math.min(60, newLength));
    });
  };

  const adjustSessionLength = (increment: boolean) => {
    if (isRunning) return;
    setSessionLength(prev => {
      const newLength = increment ? prev + 1 : prev - 1;
      const clampedLength = Math.max(1, Math.min(60, newLength));
      
      // If we're in session mode and not running, update timeLeft
      if (isSession && !isRunning) {
        setTimeLeft(clampedLength * 60);
      }
      
      return clampedLength;
    });
  };

  // Calculate progress percentage for visual indicator
  const totalTime = isSession ? sessionLength * 60 : breakLength * 60;
  const progress = ((totalTime - timeLeft) / totalTime) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex items-center justify-center p-4">
      <div className="bg-white/10 backdrop-blur-lg rounded-3xl shadow-2xl p-8 w-full max-w-md border border-white/20">
        {/* Title */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">25 + 5 Clock</h1>
          <p className="text-white/70">Pomodoro Timer</p>
        </div>

        {/* Timer Display */}
        <div className="relative mb-8">
          <div className="w-64 h-64 mx-auto relative">
            {/* Progress Circle */}
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="rgba(255,255,255,0.1)"
                strokeWidth="2"
              />
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke={isSession ? "#3b82f6" : "#f97316"}
                strokeWidth="2"
                strokeDasharray={`${2 * Math.PI * 45}`}
                strokeDashoffset={`${2 * Math.PI * 45 * (1 - progress / 100)}`}
                className="transition-all duration-300"
              />
            </svg>
            
            {/* Timer Content */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div id="timer-label" className="text-white/80 text-sm font-medium mb-2 flex items-center gap-2">
                {isSession ? (
                  <>
                    <Clock className="w-4 h-4" />
                    Session
                  </>
                ) : (
                  <>
                    <Coffee className="w-4 h-4" />
                    Break
                  </>
                )}
              </div>
              <div id="time-left" className="text-4xl font-bold text-white font-mono">
                {formatTime(timeLeft)}
              </div>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex justify-center gap-4 mb-8">
          <button
            id="start_stop"
            onClick={handleStartStop}
            className="bg-white/20 hover:bg-white/30 text-white p-3 rounded-full transition-all duration-200 hover:scale-105"
          >
            {isRunning ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
          </button>
          <button
            id="reset"
            onClick={handleReset}
            className="bg-white/20 hover:bg-white/30 text-white p-3 rounded-full transition-all duration-200 hover:scale-105"
          >
            <RotateCcw className="w-6 h-6" />
          </button>
        </div>

        {/* Length Controls */}
        <div className="grid grid-cols-2 gap-6">
          {/* Break Length */}
          <div className="text-center">
            <div id="break-label" className="text-white/80 text-sm font-medium mb-3">
              Break Length
            </div>
            <div className="flex items-center justify-center gap-3">
              <button
                id="break-decrement"
                onClick={() => adjustBreakLength(false)}
                className="bg-white/20 hover:bg-white/30 text-white p-2 rounded-lg transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isRunning}
              >
                <Minus className="w-4 h-4" />
              </button>
              <div id="break-length" className="text-xl font-bold text-white min-w-[3rem]">
                {breakLength}
              </div>
              <button
                id="break-increment"
                onClick={() => adjustBreakLength(true)}
                className="bg-white/20 hover:bg-white/30 text-white p-2 rounded-lg transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isRunning}
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Session Length */}
          <div className="text-center">
            <div id="session-label" className="text-white/80 text-sm font-medium mb-3">
              Session Length
            </div>
            <div className="flex items-center justify-center gap-3">
              <button
                id="session-decrement"
                onClick={() => adjustSessionLength(false)}
                className="bg-white/20 hover:bg-white/30 text-white p-2 rounded-lg transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isRunning}
              >
                <Minus className="w-4 h-4" />
              </button>
              <div id="session-length" className="text-xl font-bold text-white min-w-[3rem]">
                {sessionLength}
              </div>
              <button
                id="session-increment"
                onClick={() => adjustSessionLength(true)}
                className="bg-white/20 hover:bg-white/30 text-white p-2 rounded-lg transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isRunning}
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Audio Element */}
        <audio
          id="beep"
          ref={audioRef}
          src="https://www.soundjay.com/misc/sounds/bell-ringing-05.wav"
          preload="auto"
        />
      </div>
    </div>
  );
}

export default App;