"use client";

import { useRouter } from "next/navigation";
import { useState, useRef, useEffect } from "react";

export default function PracticePage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"tuner" | "scales">("tuner");
  const [selectedScale, setSelectedScale] = useState<string | null>(null);
  
  // Tuner state
  const [isTunerActive, setIsTunerActive] = useState(false);
  const [detectedFrequency, setDetectedFrequency] = useState<number | null>(null);
  const [closestString, setClosestString] = useState<number | null>(null);
  const [tuningAccuracy, setTuningAccuracy] = useState<number>(0); // -50 to +50 cents
  const [audioLevel, setAudioLevel] = useState<number>(0); // Visual feedback for audio input
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const playbackContextRef = useRef<AudioContext | null>(null);
  const frameCountRef = useRef<number>(0); // Count frames for 1-second updates

  // Guitar tuning notes (standard tuning)
  const tuningNotes = [
    { string: "E (6th)", note: "E2", frequency: 82.41 },
    { string: "A (5th)", note: "A2", frequency: 110.0 },
    { string: "D (4th)", note: "D3", frequency: 146.83 },
    { string: "G (3rd)", note: "G3", frequency: 196.0 },
    { string: "B (2nd)", note: "B3", frequency: 246.94 },
    { string: "E (1st)", note: "E4", frequency: 329.63 },
  ];

  // Practice scales
  const scales = {
    "C Major": [
      { note: "C", duration: 1, fret: "3", frequency: 261.63 },
      { note: "D", duration: 1, fret: "5", frequency: 293.66 },
      { note: "E", duration: 1, fret: "7", frequency: 329.63 },
      { note: "F", duration: 1, fret: "8", frequency: 349.23 },
      { note: "G", duration: 1, fret: "10", frequency: 392.0 },
      { note: "A", duration: 1, fret: "12", frequency: 440.0 },
      { note: "B", duration: 1, fret: "14", frequency: 493.88 },
      { note: "C", duration: 1, fret: "15", frequency: 523.25 },
    ],
    "A Minor": [
      { note: "A", duration: 1, fret: "5", frequency: 220.0 },
      { note: "B", duration: 1, fret: "7", frequency: 246.94 },
      { note: "C", duration: 1, fret: "8", frequency: 261.63 },
      { note: "D", duration: 1, fret: "10", frequency: 293.66 },
      { note: "E", duration: 1, fret: "12", frequency: 329.63 },
      { note: "F", duration: 1, fret: "13", frequency: 349.23 },
      { note: "G", duration: 1, fret: "15", frequency: 392.0 },
      { note: "A", duration: 1, fret: "17", frequency: 440.0 },
    ],
    "G Major": [
      { note: "G", duration: 1, fret: "3", frequency: 196.0 },
      { note: "A", duration: 1, fret: "5", frequency: 220.0 },
      { note: "B", duration: 1, fret: "7", frequency: 246.94 },
      { note: "C", duration: 1, fret: "8", frequency: 261.63 },
      { note: "D", duration: 1, fret: "10", frequency: 293.66 },
      { note: "E", duration: 1, fret: "12", frequency: 329.63 },
      { note: "F#", duration: 1, fret: "14", frequency: 369.99 },
      { note: "G", duration: 1, fret: "15", frequency: 392.0 },
    ],
    "E Minor": [
      { note: "E", duration: 1, fret: "0", frequency: 164.81 },
      { note: "F#", duration: 1, fret: "2", frequency: 184.99 },
      { note: "G", duration: 1, fret: "3", frequency: 196.0 },
      { note: "A", duration: 1, fret: "5", frequency: 220.0 },
      { note: "B", duration: 1, fret: "7", frequency: 246.94 },
      { note: "C", duration: 1, fret: "8", frequency: 261.63 },
      { note: "D", duration: 1, fret: "10", frequency: 293.66 },
      { note: "E", duration: 1, fret: "12", frequency: 329.63 },
    ],
  };

  // Play reference tone for tuning
  const playReferenceTone = (frequency: number) => {
    if (!playbackContextRef.current) {
      playbackContextRef.current = new AudioContext();
    }

    const context = playbackContextRef.current;
    const now = context.currentTime;

    // Create realistic guitar tone with harmonics
    const fundamentalGain = context.createGain();
    const harmonic2Gain = context.createGain();
    const harmonic3Gain = context.createGain();
    const masterGain = context.createGain();

    const fundamental = context.createOscillator();
    const harmonic2 = context.createOscillator();
    const harmonic3 = context.createOscillator();

    fundamental.frequency.value = frequency;
    harmonic2.frequency.value = frequency * 2;
    harmonic3.frequency.value = frequency * 3;

    fundamental.type = "triangle";
    harmonic2.type = "sine";
    harmonic3.type = "sine";

    fundamental.connect(fundamentalGain);
    harmonic2.connect(harmonic2Gain);
    harmonic3.connect(harmonic3Gain);

    fundamentalGain.connect(masterGain);
    harmonic2Gain.connect(masterGain);
    harmonic3Gain.connect(masterGain);

    const filter = context.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 2000;
    masterGain.connect(filter);
    filter.connect(context.destination);

    fundamentalGain.gain.value = 0.4;
    harmonic2Gain.gain.value = 0.2;
    harmonic3Gain.gain.value = 0.1;

    masterGain.gain.setValueAtTime(0, now);
    masterGain.gain.linearRampToValueAtTime(0.5, now + 0.01);
    masterGain.gain.exponentialRampToValueAtTime(0.01, now + 1.5);

    fundamental.start(now);
    harmonic2.start(now);
    harmonic3.start(now);

    fundamental.stop(now + 1.5);
    harmonic2.stop(now + 1.5);
    harmonic3.stop(now + 1.5);
  };

  // Stop tuner
  const stopTuner = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach(track => track.stop());
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
    }
    setIsTunerActive(false);
    setDetectedFrequency(null);
    setClosestString(null);
    setTuningAccuracy(0);
    setAudioLevel(0);
  };

  useEffect(() => {
    return () => {
      stopTuner();
      if (playbackContextRef.current) {
        playbackContextRef.current.close();
      }
    };
  }, []);

  // Pitch detection using autocorrelation
  const detectPitch = (buffer: Float32Array, sampleRate: number): number | null => {
    // Find the fundamental frequency using autocorrelation
    const SIZE = buffer.length;
    const MAX_SAMPLES = Math.floor(SIZE / 2);
    let best_offset = -1;
    let best_correlation = 0;
    let rms = 0;

    // Calculate RMS (root mean square) to detect if there's enough signal
    for (let i = 0; i < SIZE; i++) {
      const val = buffer[i];
      rms += val * val;
    }
    rms = Math.sqrt(rms / SIZE);
    
    // If signal is too weak, return null
    if (rms < 0.01) return null;

    // Autocorrelation
    let lastCorrelation = 1;
    for (let offset = 1; offset < MAX_SAMPLES; offset++) {
      let correlation = 0;
      for (let i = 0; i < MAX_SAMPLES; i++) {
        correlation += Math.abs(buffer[i] - buffer[i + offset]);
      }
      correlation = 1 - correlation / MAX_SAMPLES;
      
      if (correlation > 0.9 && correlation > lastCorrelation) {
        const foundGoodCorrelation = correlation > best_correlation;
        if (foundGoodCorrelation) {
          best_correlation = correlation;
          best_offset = offset;
        }
      }
      lastCorrelation = correlation;
    }

    if (best_correlation > 0.01 && best_offset !== -1) {
      const fundamentalFreq = sampleRate / best_offset;
      return fundamentalFreq;
    }
    return null;
  };

  // Convert frequency to cents difference from target
  const frequencyToCents = (detected: number, target: number): number => {
    return 1200 * Math.log2(detected / target);
  };

  // Find closest string to detected frequency
  const findClosestString = (frequency: number): { index: number; cents: number } | null => {
    if (!frequency) return null;
    
    let closestIndex = 0;
    let smallestDiff = Infinity;
    
    tuningNotes.forEach((tuning, index) => {
      const cents = Math.abs(frequencyToCents(frequency, tuning.frequency));
      if (cents < smallestDiff) {
        smallestDiff = cents;
        closestIndex = index;
      }
    });
    
    // Only return if within reasonable range (within 50 cents)
    if (smallestDiff < 50) {
      const cents = frequencyToCents(frequency, tuningNotes[closestIndex].frequency);
      return { index: closestIndex, cents };
    }
    return null;
  };

  // Analyze audio from microphone
  const analyzeAudio = () => {
    if (!analyserRef.current || !audioContextRef.current) return;

    const analyser = analyserRef.current;
    const bufferLength = analyser.fftSize;
    const buffer = new Float32Array(bufferLength);
    analyser.getFloatTimeDomainData(buffer);

    // Calculate audio level for visual feedback (update continuously)
    let sum = 0;
    for (let i = 0; i < buffer.length; i++) {
      sum += buffer[i] * buffer[i];
    }
    const rms = Math.sqrt(sum / buffer.length);
    setAudioLevel(Math.min(rms * 10, 1)); // Normalize to 0-1

    // Only update tuning feedback every 1 second (approximately 60 frames at 60fps)
    frameCountRef.current++;
    if (frameCountRef.current >= 60) {
      frameCountRef.current = 0;

      const frequency = detectPitch(buffer, audioContextRef.current.sampleRate);
      
      if (frequency && frequency > 50 && frequency < 1000) {
        setDetectedFrequency(frequency);
        const result = findClosestString(frequency);
        if (result) {
          setClosestString(result.index);
          setTuningAccuracy(result.cents);
        }
      } else {
        setDetectedFrequency(null);
        setClosestString(null);
        setTuningAccuracy(0);
      }
    }

    animationFrameRef.current = requestAnimationFrame(analyzeAudio);
  };

  // Start tuner with microphone access
  const startTuner = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;

      audioContextRef.current = new AudioContext();
      const source = audioContextRef.current.createMediaStreamSource(stream);
      
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 2048;
      analyserRef.current.smoothingTimeConstant = 0.8;
      
      source.connect(analyserRef.current);
      
      setIsTunerActive(true);
      frameCountRef.current = 0; // Reset frame counter
      analyzeAudio();
    } catch (error) {
      console.error("Error accessing microphone:", error);
      alert("Could not access microphone. Please grant permission and try again.");
    }
  };

  // Navigate to sheet music with scale data
  const practiceScale = (scaleName: string) => {
    const scaleData = scales[scaleName as keyof typeof scales];
    // Store scale data in sessionStorage to pass to sheet music page
    sessionStorage.setItem('practiceScale', JSON.stringify({
      name: scaleName,
      notes: scaleData
    }));
    router.push('/sheet-music?practice=true');
  };

  // Get tuning status color and message
  const getTuningStatus = () => {
    if (!isTunerActive) return { color: "text-white/50", message: "Click Start to begin tuning" };
    if (closestString === null) return { color: "text-yellow-400", message: "Play a string..." };
    
    const cents = Math.abs(tuningAccuracy);
    if (cents < 5) return { color: "text-green-400", message: "Perfect! ✓" };
    if (cents < 15) return { color: "text-green-300", message: "Very close!" };
    if (cents < 30) return { color: "text-yellow-400", message: tuningAccuracy > 0 ? "Too high ↓" : "Too low ↑" };
    return { color: "text-red-400", message: tuningAccuracy > 0 ? "Much too high ↓↓" : "Much too low ↑↑" };
  };

  const tuningStatus = getTuningStatus();

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 text-white p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-bold">Practice Mode</h1>
          <button
            onClick={() => router.push("/sheet-music")}
            className="px-6 py-3 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
          >
            Back to Sheet Music
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-4 mb-8">
          <button
            onClick={() => setActiveTab("tuner")}
            className={`px-8 py-4 rounded-lg font-semibold transition-all ${
              activeTab === "tuner"
                ? "bg-blue-600 shadow-lg scale-105"
                : "bg-white/10 hover:bg-white/20"
            }`}
          >
            Guitar Tuner
          </button>
          <button
            onClick={() => setActiveTab("scales")}
            className={`px-8 py-4 rounded-lg font-semibold transition-all ${
              activeTab === "scales"
                ? "bg-blue-600 shadow-lg scale-105"
                : "bg-white/10 hover:bg-white/20"
            }`}
          >
            Practice Scales
          </button>
        </div>

        {/* Tuner Tab */}
        {activeTab === "tuner" && (
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8">
            <h2 className="text-3xl font-bold mb-6">
              Chromatic Guitar Tuner
            </h2>
            <p className="text-white/70 mb-8">
              Play each string on your guitar and watch the tuner detect the pitch in real-time.
            </p>

            {/* Tuner Control */}
            <div className="flex justify-center mb-8">
              {!isTunerActive ? (
                <button
                  onClick={startTuner}
                  className="px-12 py-6 bg-green-600 hover:bg-green-700 rounded-xl font-bold text-2xl transition-all shadow-lg hover:scale-105"
                >
                  🎤 Start Tuner
                </button>
              ) : (
                <button
                  onClick={stopTuner}
                  className="px-12 py-6 bg-red-600 hover:bg-red-700 rounded-xl font-bold text-2xl transition-all shadow-lg hover:scale-105"
                >
                  ⏹️ Stop Tuner
                </button>
              )}
            </div>

            {/* Tuning Display */}
            <div className="bg-black/30 rounded-2xl p-8 mb-8">
              <div className="text-center mb-6">
                <div className={`text-6xl font-bold mb-4 ${tuningStatus.color}`}>
                  {closestString !== null ? tuningNotes[closestString].note : "—"}
                </div>
                <div className={`text-2xl font-semibold ${tuningStatus.color}`}>
                  {tuningStatus.message}
                </div>
                {detectedFrequency && (
                  <div className="text-white/50 text-sm mt-2">
                    {detectedFrequency.toFixed(1)} Hz
                  </div>
                )}
              </div>

              {/* Audio level indicator */}
              {isTunerActive && (
                <div className="mb-6">
                  <div className="text-xs text-white/50 mb-2 text-center">Audio Input Level</div>
                  <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-green-400 to-blue-500 transition-all duration-100"
                      style={{ width: `${audioLevel * 100}%` }}
                    ></div>
                  </div>
                </div>
              )}

              {/* Visual tuning meter */}
              {isTunerActive && (
                <div className="relative h-16 bg-white/10 rounded-full overflow-hidden">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-1 h-full bg-white/50"></div>
                  </div>
                  {closestString !== null && (
                    <div
                      className="absolute top-0 h-full w-2 transition-all duration-100"
                      style={{
                        left: `calc(50% + ${Math.max(-50, Math.min(50, tuningAccuracy))}%)`,
                        transform: 'translateX(-50%)',
                        backgroundColor: Math.abs(tuningAccuracy) < 5 ? '#4ade80' : Math.abs(tuningAccuracy) < 15 ? '#fbbf24' : '#f87171'
                      }}
                    ></div>
                  )}
                  <div className="absolute inset-0 flex items-center justify-between px-4 text-xs text-white/50">
                    <span>♭ Flat</span>
                    <span>♯ Sharp</span>
                  </div>
                </div>
              )}
            </div>

            {/* String Reference */}
            <div className="grid gap-3">
              {tuningNotes.map((tuning, index) => (
                <div
                  key={index}
                  className={`flex items-center justify-between p-4 rounded-xl transition-all border-2 ${
                    closestString === index && isTunerActive
                      ? "bg-blue-600/30 border-blue-400 scale-105"
                      : "bg-white/5 border-white/10"
                  }`}
                >
                  <div className="flex items-center gap-4 flex-1">
                    <div className="text-left flex-1">
                      <div className="text-lg font-bold">{tuning.string}</div>
                      <div className="text-white/60 text-sm">
                        {isTunerActive ? (
                          <span className="font-semibold text-white/90">{tuning.note}</span>
                        ) : (
                          `${tuning.frequency.toFixed(2)} Hz`
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => playReferenceTone(tuning.frequency)}
                      className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg text-sm font-medium transition-colors"
                      title="Play reference tone"
                    >
                      🔊 Play
                    </button>
                    {closestString === index && isTunerActive && (
                      <div className="text-2xl">🎯</div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 p-6 bg-blue-600/20 rounded-xl border border-blue-400/30">
              <h3 className="font-bold text-lg mb-2">💡 Tuning Tips</h3>
              <ul className="text-white/80 space-y-2">
                <li>• Pluck one string at a time clearly</li>
                <li>• Tune in a quiet environment for best results</li>
                <li>• If the pitch is too low (♭), tighten the string</li>
                <li>• If the pitch is too high (♯), loosen the string</li>
                <li>• Aim for the green &quot;Perfect!&quot; indicator</li>
              </ul>
            </div>
          </div>
        )}

        {/* Scales Tab */}
        {activeTab === "scales" && (
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8">
            <h2 className="text-3xl font-bold mb-6">Practice Scales</h2>
            <p className="text-white/70 mb-8">
              Select a scale to practice. You&apos;ll see the notes on sheet music and can play along!
            </p>

            <div className="grid md:grid-cols-2 gap-6">
              {Object.keys(scales).map((scaleName) => (
                <button
                  key={scaleName}
                  onClick={() => practiceScale(scaleName)}
                  className="p-6 rounded-xl transition-all border-2 bg-white/5 hover:bg-white/10 border-white/10 hover:border-blue-400 hover:scale-105"
                >
                  <div className="flex items-center justify-between">
                    <div className="text-left">
                      <div className="text-2xl font-bold mb-2">
                        {scaleName}
                      </div>
                      <div className="text-white/60">
                        {scales[scaleName as keyof typeof scales].length} notes
                      </div>
                      <div className="text-sm text-white/50 mt-2">
                        Click to view on sheet music &rarr;
                      </div>
                    </div>
                    <div className="text-4xl">
                      🎼
                    </div>
                  </div>
                </button>
              ))}
            </div>

            <div className="mt-8 p-6 bg-purple-600/20 rounded-xl border border-purple-400/30">
              <h3 className="font-bold text-lg mb-2">🎸 Practice Tips</h3>
              <ul className="text-white/80 space-y-2">
                <li>• Start slowly and focus on clean notes</li>
                <li>• Use alternate picking (down-up-down-up)</li>
                <li>• Practice ascending and descending</li>
                <li>• Gradually increase your speed as you improve</li>
                <li>• Use the sheet music view to see timing and notes</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
