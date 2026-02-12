"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export default function SheetMusicPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [viewMode, setViewMode] = useState<"simple" | "sheet">("simple");
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentNoteIndex, setCurrentNoteIndex] = useState(-1);
  const [practiceScaleName, setPracticeScaleName] = useState<string | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Default mock data for demonstration
  const defaultTimingBars = [
    { note: "E", duration: 2, fret: "0", frequency: 329.63 }, // E4
    { note: "A", duration: 2, fret: "0", frequency: 440.00 }, // A4
    { note: "D", duration: 1, fret: "0", frequency: 293.66 }, // D4
    { note: "G", duration: 1, fret: "0", frequency: 392.00 }, // G4
    { note: "B", duration: 2, fret: "2", frequency: 493.88 }, // B4
    { note: "E", duration: 2, fret: "3", frequency: 659.25 }, // E5
    { note: "A", duration: 1, fret: "2", frequency: 440.00 }, // A4
    { note: "D", duration: 1, fret: "0", frequency: 293.66 }, // D4
  ];

  const [timingBars, setTimingBars] = useState(defaultTimingBars);

  // Load practice scale from sessionStorage if coming from practice mode
  useEffect(() => {
    const isPracticeMode = searchParams.get('practice') === 'true';
    if (isPracticeMode) {
      const scaleData = sessionStorage.getItem('practiceScale');
      if (scaleData) {
        try {
          const parsed = JSON.parse(scaleData);
          // Use a microtask to avoid setState during render
          Promise.resolve().then(() => {
            setPracticeScaleName(parsed.name);
            setTimingBars(parsed.notes);
          });
          // Clear the session storage after loading
          sessionStorage.removeItem('practiceScale');
        } catch (error) {
          console.error('Error loading practice scale:', error);
        }
      }
    }
  }, [searchParams]);

  // Initialize audio context
  useEffect(() => {
    audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    
    return () => {
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  // Play a single note with realistic guitar sound
  const playNote = (frequency: number, duration: number) => {
    if (!audioContextRef.current) return;

    const context = audioContextRef.current;
    const now = context.currentTime;

    // Create multiple oscillators for harmonics (more realistic guitar sound)
    const fundamentalGain = context.createGain();
    const harmonic2Gain = context.createGain();
    const harmonic3Gain = context.createGain();
    const harmonic4Gain = context.createGain();

    // Master gain for overall volume control
    const masterGain = context.createGain();

    // Create oscillators for fundamental and harmonics
    const fundamental = context.createOscillator();
    const harmonic2 = context.createOscillator();
    const harmonic3 = context.createOscillator();
    const harmonic4 = context.createOscillator();

    // Set frequencies (fundamental + harmonics)
    fundamental.frequency.value = frequency;
    harmonic2.frequency.value = frequency * 2;
    harmonic3.frequency.value = frequency * 3;
    harmonic4.frequency.value = frequency * 4;

    // Use triangle wave for more guitar-like tone
    fundamental.type = "triangle";
    harmonic2.type = "sine";
    harmonic3.type = "sine";
    harmonic4.type = "sine";

    // Connect oscillators to their gain nodes
    fundamental.connect(fundamentalGain);
    harmonic2.connect(harmonic2Gain);
    harmonic3.connect(harmonic3Gain);
    harmonic4.connect(harmonic4Gain);

    // Connect all gains to master gain
    fundamentalGain.connect(masterGain);
    harmonic2Gain.connect(masterGain);
    harmonic3Gain.connect(masterGain);
    harmonic4Gain.connect(masterGain);

    // Add a low-pass filter for warmth
    const filter = context.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 2000;
    filter.Q.value = 1;

    // Connect master gain through filter to destination
    masterGain.connect(filter);
    filter.connect(context.destination);

    // Set harmonic levels (fundamental is loudest, harmonics decrease)
    fundamentalGain.gain.value = 0.4;
    harmonic2Gain.gain.value = 0.2;
    harmonic3Gain.gain.value = 0.1;
    harmonic4Gain.gain.value = 0.05;

    // Guitar-like envelope: quick attack, sustain, then decay
    masterGain.gain.setValueAtTime(0, now);
    masterGain.gain.linearRampToValueAtTime(0.8, now + 0.005); // Fast attack
    masterGain.gain.linearRampToValueAtTime(0.6, now + 0.05); // Slight decay
    masterGain.gain.linearRampToValueAtTime(0.5, now + duration * 0.7); // Sustain
    masterGain.gain.exponentialRampToValueAtTime(0.01, now + duration); // Release

    // Start all oscillators
    fundamental.start(now);
    harmonic2.start(now);
    harmonic3.start(now);
    harmonic4.start(now);

    // Stop all oscillators
    fundamental.stop(now + duration);
    harmonic2.stop(now + duration);
    harmonic3.stop(now + duration);
    harmonic4.stop(now + duration);
  };

  // Play sequence of notes
  const playSequence = (startIndex: number = 0) => {
    if (startIndex >= timingBars.length) {
      setIsPlaying(false);
      setCurrentNoteIndex(-1);
      return;
    }

    const currentBar = timingBars[startIndex];
    setCurrentNoteIndex(startIndex);
    playNote(currentBar.frequency, currentBar.duration);

    timeoutRef.current = setTimeout(() => {
      playSequence(startIndex + 1);
    }, currentBar.duration * 1000);
  };

  // Handle play/pause
  const togglePlayback = () => {
    if (isPlaying) {
      // Pause
      setIsPlaying(false);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      setCurrentNoteIndex(-1);
    } else {
      // Play
      setIsPlaying(true);
      playSequence(0);
    }
  };

  // Handle individual note click
  const handleNoteClick = (index: number) => {
    const bar = timingBars[index];
    playNote(bar.frequency, bar.duration);
    setCurrentNoteIndex(index);
    setTimeout(() => {
      if (!isPlaying) setCurrentNoteIndex(-1);
    }, bar.duration * 1000);
  };

  // Download PDF
  const downloadPDF = () => {
    // Create a simple text representation for demo
    const content = `
Music Transcription - Guitar Tab

${timingBars.map((bar, i) => `${i + 1}. ${bar.note} - Fret ${bar.fret} - ${bar.duration}s`).join('\n')}

Guitar Tab:
e|--0--3--0--------
B|--------2--0------
G|--0--------0------
D|--0--------------
A|--0--2-----------
E|-----------------
    `.trim();

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sheet-music.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Toggle practice mode - navigate to practice page
  const togglePracticeMode = () => {
    router.push("/practice");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => practiceScaleName ? router.push("/practice") : router.push("/")}
                className="text-gray-600 hover:text-gray-800 transition-colors font-medium"
              >
                {practiceScaleName ? "← Back to Practice" : "← New Song"}
              </button>
              {practiceScaleName && (
                <div className="px-4 py-2 bg-purple-100 text-purple-700 rounded-lg font-semibold">
                  🎸 {practiceScaleName} Scale
                </div>
              )}
            </div>
            
            {/* View Toggle */}
            <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setViewMode("simple")}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  viewMode === "simple"
                    ? "bg-white text-purple-600 shadow-sm"
                    : "text-gray-600 hover:text-gray-800"
                }`}
              >
                Simple View
              </button>
              <button
                onClick={() => setViewMode("sheet")}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  viewMode === "sheet"
                    ? "bg-white text-purple-600 shadow-sm"
                    : "text-gray-600 hover:text-gray-800"
                }`}
              >
                Sheet Music
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Playback Controls */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
          <div className="flex items-center justify-center gap-4">
            <button
              onClick={togglePlayback}
              className="flex items-center gap-2 px-8 py-4 bg-purple-600 text-white font-semibold rounded-xl hover:bg-purple-700 transition-colors shadow-lg"
            >
              {isPlaying ? (
                <>
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <rect x="6" y="4" width="4" height="16" />
                    <rect x="14" y="4" width="4" height="16" />
                  </svg>
                  Pause
                </>
              ) : (
                <>
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                  Play
                </>
              )}
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          {/* Timing Bars Section */}
          <div className={`p-8 border-b border-gray-200 ${viewMode === "sheet" ? "bg-gray-50" : ""}`}>
            <h2 className="text-xl font-semibold text-gray-800 mb-6">
              Timing & Notes
            </h2>
            
            {/* Timing Visualization */}
            <div className="space-y-4">
              {/* Timeline */}
              <div className="flex items-center gap-2 mb-8">
                {timingBars.map((bar, index) => (
                  <div
                    key={index}
                    className="relative"
                    style={{ flex: bar.duration }}
                  >
                    {/* Note Block */}
                    <button
                      onClick={() => handleNoteClick(index)}
                      className={`w-full rounded-lg p-4 transition-all cursor-pointer shadow-md ${
                        currentNoteIndex === index
                          ? "bg-yellow-400 scale-110 shadow-xl"
                          : "bg-purple-500 hover:bg-purple-600"
                      }`}
                    >
                      <div className={`text-center ${
                        currentNoteIndex === index ? "text-purple-900" : "text-white"
                      }`}>
                        <div className="text-2xl font-bold">{bar.note}</div>
                        <div className="text-sm opacity-90">Fret {bar.fret}</div>
                      </div>
                    </button>
                    {/* Duration Indicator */}
                    <div className="absolute -bottom-6 left-0 right-0 text-center text-xs text-gray-500">
                      {bar.duration}s
                    </div>
                  </div>
                ))}
              </div>

              {/* Guitar Fretboard Reference */}
              <div className="mt-12 p-6 bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl">
                <h3 className="text-sm font-semibold text-gray-700 mb-4">Guitar Strings</h3>
                <div className="space-y-2">
                  {["E (High)", "B", "G", "D", "A", "E (Low)"].map((string, index) => (
                    <div key={index} className="flex items-center gap-4">
                      <span className="text-sm font-medium text-gray-600 w-20">{string}</span>
                      <div className="flex-1 h-1 bg-gray-300 rounded"></div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Sheet Music Section */}
          <div className={`p-8 transition-all relative ${
            viewMode === "simple" ? "max-h-48 overflow-hidden" : ""
          }`}>
            <h2 className="text-xl font-semibold text-gray-800 mb-6">
              Traditional Notation
            </h2>
            
            {/* Mock Sheet Music */}
            <div className="bg-white p-8 rounded-xl border-2 border-gray-200">
              {/* Staff Lines */}
              <div className="relative h-48">
                {[0, 1, 2, 3, 4].map((line) => (
                  <div
                    key={line}
                    className="absolute w-full border-t-2 border-gray-800"
                    style={{ top: `${line * 25}%` }}
                  ></div>
                ))}
                
                {/* Treble Clef Symbol */}
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-6xl">
                  𝄞
                </div>

                {/* Mock Notes */}
                <div className="absolute left-24 top-0 w-full h-full flex items-center gap-8">
                  {timingBars.slice(0, 6).map((_, index) => (
                    <div key={index} className="relative">
                      <div className="w-6 h-6 bg-gray-800 rounded-full"></div>
                      <div className="absolute left-1/2 -translate-x-1/2 top-6 w-0.5 h-16 bg-gray-800"></div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tablature */}
              <div className="mt-8 pt-8 border-t-2 border-gray-200">
                <h3 className="text-sm font-semibold text-gray-700 mb-4">Guitar Tab</h3>
                <div className="font-mono text-sm space-y-1">
                  <div className="flex gap-2">
                    <span className="text-gray-500 w-8">e|</span>
                    <span>--0--3--0--------</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-gray-500 w-8">B|</span>
                    <span>--------2--0------</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-gray-500 w-8">G|</span>
                    <span>--0--------0------</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-gray-500 w-8">D|</span>
                    <span>--0--------------</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-gray-500 w-8">A|</span>
                    <span>--0--2-----------</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-gray-500 w-8">E|</span>
                    <span>-----------------</span>
                  </div>
                </div>
              </div>
            </div>

            {viewMode === "simple" && (
              <div className="absolute inset-0 flex items-center justify-center bg-white/90 backdrop-blur-sm rounded-xl">
                <div className="text-center">
                  <p className="text-gray-600 font-medium mb-2">
                    Switch to Sheet Music view to see full notation
                  </p>
                  <button
                    onClick={() => setViewMode("sheet")}
                    className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                  >
                    View Sheet Music
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex gap-4 justify-center">
          <button
            onClick={downloadPDF}
            className="px-6 py-3 bg-white border-2 border-purple-600 text-purple-600 font-semibold rounded-xl hover:bg-purple-50 transition-colors"
          >
            Download PDF
          </button>
          <button
            onClick={togglePracticeMode}
            className="px-6 py-3 bg-purple-600 text-white font-semibold rounded-xl hover:bg-purple-700 transition-colors shadow-lg"
          >
            Practice Mode
          </button>
        </div>
      </div>
    </div>
  );
}
