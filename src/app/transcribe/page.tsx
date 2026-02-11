"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function TranscribePage() {
  const router = useRouter();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleGenerateSheetMusic = () => {
    setIsProcessing(true);
    
    // Simulate processing time
    setTimeout(() => {
      router.push("/sheet-music");
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 flex flex-col items-center justify-center p-6">
      <div className="max-w-md w-full space-y-8">
        {/* Title */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-gray-800">
            Ready to transcribe
          </h1>
          <p className="text-gray-600">
            We&apos;ll analyze the song and create your sheet music
          </p>
        </div>

        {/* Action Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8 space-y-6">
          {/* Info Display */}
          <div className="space-y-3">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <span className="text-sm text-gray-600">Instrument</span>
              <span className="font-semibold text-gray-800">🎸 Guitar</span>
            </div>
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <span className="text-sm text-gray-600">Source</span>
              <span className="font-semibold text-gray-800">Music Link</span>
            </div>
          </div>

          {/* Generate Button */}
          <button
            onClick={handleGenerateSheetMusic}
            disabled={isProcessing}
            className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white font-semibold py-4 px-6 rounded-xl transition-colors text-lg shadow-lg hover:shadow-xl relative overflow-hidden"
          >
            {isProcessing ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing...
              </span>
            ) : (
              "Generate Sheet Music"
            )}
          </button>

          {/* Helper Text */}
          <p className="text-center text-sm text-gray-500">
            This may take a few seconds
          </p>
        </div>

        {/* Back Link */}
        <button
          onClick={() => router.back()}
          disabled={isProcessing}
          className="w-full text-center text-gray-500 hover:text-gray-700 transition-colors disabled:opacity-50"
        >
          ← Back
        </button>
      </div>
    </div>
  );
}
