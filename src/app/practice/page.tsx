"use client";

import { useRouter } from "next/navigation";
import { useState, useRef, useEffect } from "react";

export default function PracticePage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"tuner" | "scales">("tuner");
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentNoteIndex, setCurrentNoteIndex] = useState(-1);
  const [selectedScale, setSelectedScale] = useState<string | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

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
      { note: "C", frequency: 261.63, fret: "3" },
      { note: "D", frequency: 293.66, fret: "5" },
      { note: "E", frequency: 329.63, fret: "7" },
      { note: "F", frequency: 349.23, fret: "8" },
      { note: "G", frequency: 392.0, fret: "10" },
      { note: "A", frequency: 440.0, fret: "12" },
      { note: "B", frequency: 493.88, fret: "14" },
      { note: "C", frequency: 523.25, fret: "15" },
    ],
    "A Minor": [
      { note: "A", frequency: 220.0, fret: "5" },
      { note: "B", frequency: 246.94, fret: "7" },
      { note: "C", frequency: 261.63, fret: "8" },
      { note: "D", frequency: 293.66, fret: "10" },
      { note: "E", frequency: 329.63, fret: "12" },
      { note: "F", frequency: 349.23, fret: "13" },
      { note: "G", frequency: 392.0, fret: "15" },
      { note: "A", frequency: 440.0, fret: "17" },
    ],
    "G Major": [
      { note: "G", frequency: 196.0, fret: "3" },
      { note: "A", frequency: 220.0, fret: "5" },
      { note: "B", frequency: 246.94, fret: "7" },
      { note: "C", frequency: 261.63, fret: "8" },
      { note: "D", frequency: 293.66, fret: "10" },
      { note: "E", frequency: 329.63, fret: "12" },
      { note: "F#", frequency: 369.99, fret: "14" },
      { note: "G", frequency: 392.0, fret: "15" },
    ],
    "E Minor": [
      { note: "E", frequency: 164.81, fret: "0" },
      { note: "F#", frequency: 184.99, fret: "2" },
      { note: "G", frequency: 196.0, fret: "3" },
      { note: "A", frequency: 220.0, fret: "5" },
      { note: "B", frequency: 246.94, fret: "7" },
      { note: "C", frequency: 261.63, fret: "8" },
      { note: "D", frequency: 293.66, fret: "10" },
      { note: "E", frequency: 329.63, fret: "12" },
    ],
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  const playNote = (frequency: number, duration: number = 1.5) => {
    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContext();
    }

    const context = audioContextRef.current;
    const oscillator = context.createOscillator();
    const gainNode = context.createGain();

    oscillator.frequency.value = frequency;
    oscillator.type = "sine";

    gainNode.gain.setValueAtTime(0, context.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.3, context.currentTime + 0.01);
    gainNode.gain.exponentialRampToValueAtTime(
      0.01,
      context.currentTime + duration
    );

    oscillator.connect(gainNode);
    gainNode.connect(context.destination);

    oscillator.start(context.currentTime);
    oscillator.stop(context.currentTime + duration);
  };

  const playTuningNote = (frequency: number) => {
    playNote(frequency, 2);
  };

  const playScale = (scaleName: string) => {
    if (isPlaying) {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      setIsPlaying(false);
      setCurrentNoteIndex(-1);
      return;
    }

    setSelectedScale(scaleName);
    setIsPlaying(true);
    const scaleNotes = scales[scaleName as keyof typeof scales];

    const playSequence = (index: number = 0) => {
      if (index >= scaleNotes.length) {
        setIsPlaying(false);
        setCurrentNoteIndex(-1);
        return;
      }

      setCurrentNoteIndex(index);
      playNote(scaleNotes[index].frequency, 0.8);

      timeoutRef.current = setTimeout(() => {
        playSequence(index + 1);
      }, 800);
    };

    playSequence();
  };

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
              Standard Guitar Tuning
            </h2>
            <p className="text-white/70 mb-8">
              Click each string to hear the correct tuning note. Match your
              guitar strings to these sounds.
            </p>

            <div className="grid gap-4">
              {tuningNotes.map((tuning, index) => (
                <button
                  key={index}
                  onClick={() => playTuningNote(tuning.frequency)}
                  className="flex items-center justify-between p-6 bg-white/5 hover:bg-white/10 rounded-xl transition-all hover:scale-102 border border-white/10"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center font-bold text-xl">
                      {6 - index}
                    </div>
                    <div className="text-left">
                      <div className="text-xl font-bold">{tuning.string}</div>
                      <div className="text-white/60">{tuning.note}</div>
                    </div>
                  </div>
                  <div className="text-3xl">🎵</div>
                </button>
              ))}
            </div>

            <div className="mt-8 p-6 bg-blue-600/20 rounded-xl border border-blue-400/30">
              <h3 className="font-bold text-lg mb-2">💡 Tuning Tips</h3>
              <ul className="text-white/80 space-y-2">
                <li>• Start with the 6th string (thickest) and work your way down</li>
                <li>• Turn the tuning peg slowly while listening carefully</li>
                <li>• If the pitch is too low, tighten the string</li>
                <li>• If the pitch is too high, loosen the string</li>
              </ul>
            </div>
          </div>
        )}

        {/* Scales Tab */}
        {activeTab === "scales" && (
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8">
            <h2 className="text-3xl font-bold mb-6">Practice Scales</h2>
            <p className="text-white/70 mb-8">
              Select a scale to practice. Click Play to hear the scale, then
              try playing along on your guitar!
            </p>

            <div className="grid md:grid-cols-2 gap-6 mb-8">
              {Object.keys(scales).map((scaleName) => (
                <button
                  key={scaleName}
                  onClick={() => playScale(scaleName)}
                  className={`p-6 rounded-xl transition-all border-2 ${
                    selectedScale === scaleName && isPlaying
                      ? "bg-green-600 border-green-400 scale-105"
                      : "bg-white/5 hover:bg-white/10 border-white/10 hover:border-white/30"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="text-left">
                      <div className="text-2xl font-bold mb-2">
                        {scaleName}
                      </div>
                      <div className="text-white/60">
                        {scales[scaleName as keyof typeof scales].length} notes
                      </div>
                    </div>
                    <div className="text-4xl">
                      {selectedScale === scaleName && isPlaying ? "⏸️" : "▶️"}
                    </div>
                  </div>
                </button>
              ))}
            </div>

            {/* Scale Visualization */}
            {selectedScale && (
              <div className="bg-white/5 rounded-xl p-6 border border-white/10">
                <h3 className="text-2xl font-bold mb-4">{selectedScale} Scale</h3>
                <div className="flex flex-wrap gap-3">
                  {scales[selectedScale as keyof typeof scales].map(
                    (note, index) => (
                      <div
                        key={index}
                        className={`px-6 py-4 rounded-lg font-bold transition-all ${
                          currentNoteIndex === index && isPlaying
                            ? "bg-yellow-500 text-black scale-110"
                            : "bg-white/10"
                        }`}
                      >
                        <div className="text-2xl">{note.note}</div>
                        <div className="text-sm text-white/60">
                          Fret {note.fret}
                        </div>
                      </div>
                    )
                  )}
                </div>

                <div className="mt-6 p-4 bg-purple-600/20 rounded-lg border border-purple-400/30">
                  <h4 className="font-bold mb-2">🎸 Practice Tips</h4>
                  <ul className="text-white/80 space-y-1 text-sm">
                    <li>• Start slowly and focus on clean notes</li>
                    <li>• Use alternate picking (down-up-down-up)</li>
                    <li>• Practice ascending and descending</li>
                    <li>• Gradually increase your speed as you improve</li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
