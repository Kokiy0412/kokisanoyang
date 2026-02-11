"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SheetMusicPage() {
  const router = useRouter();
  const [viewMode, setViewMode] = useState<"simple" | "sheet">("simple");

  // Mock data for demonstration
  const timingBars = [
    { note: "E", duration: 2, fret: "0" },
    { note: "A", duration: 2, fret: "0" },
    { note: "D", duration: 1, fret: "0" },
    { note: "G", duration: 1, fret: "0" },
    { note: "B", duration: 2, fret: "2" },
    { note: "E", duration: 2, fret: "3" },
    { note: "A", duration: 1, fret: "2" },
    { note: "D", duration: 1, fret: "0" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => router.push("/")}
              className="text-gray-600 hover:text-gray-800 transition-colors"
            >
              ← New Song
            </button>
            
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
                    <div className="bg-purple-500 hover:bg-purple-600 rounded-lg p-4 transition-colors cursor-pointer shadow-md">
                      <div className="text-white text-center">
                        <div className="text-2xl font-bold">{bar.note}</div>
                        <div className="text-sm opacity-90">Fret {bar.fret}</div>
                      </div>
                    </div>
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
          <div className={`p-8 transition-all ${
            viewMode === "simple" ? "opacity-30 max-h-48 overflow-hidden" : "opacity-100"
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
              <div className="absolute inset-0 flex items-center justify-center bg-white/80 backdrop-blur-sm">
                <p className="text-gray-600 font-medium">
                  Switch to Sheet Music view to see full notation
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex gap-4 justify-center">
          <button className="px-6 py-3 bg-white border-2 border-purple-600 text-purple-600 font-semibold rounded-xl hover:bg-purple-50 transition-colors">
            Download PDF
          </button>
          <button className="px-6 py-3 bg-purple-600 text-white font-semibold rounded-xl hover:bg-purple-700 transition-colors shadow-lg">
            Practice Mode
          </button>
        </div>
      </div>
    </div>
  );
}
