"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function InstrumentPage() {
  const router = useRouter();
  const [selectedInstrument, setSelectedInstrument] = useState("guitar");

  const handleContinue = () => {
    sessionStorage.setItem("instrument", selectedInstrument);
    router.push("/transcribe");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 flex flex-col items-center justify-center p-6">
      <div className="max-w-md w-full space-y-8">
        {/* Title */}
        <h1 className="text-center text-3xl font-bold text-gray-800">
          What are you playing?
        </h1>

        {/* Instrument Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8 space-y-6">
          <button
            onClick={() => setSelectedInstrument("guitar")}
            className={`w-full p-6 rounded-xl border-2 transition-all ${
              selectedInstrument === "guitar"
                ? "border-purple-600 bg-purple-50 shadow-lg"
                : "border-gray-200 hover:border-gray-300"
            }`}
          >
            <div className="flex items-center gap-4">
              <div className="text-5xl">🎸</div>
              <div className="text-left">
                <h3 className="text-xl font-semibold text-gray-800">Guitar</h3>
                <p className="text-sm text-gray-500">6-string acoustic or electric</p>
              </div>
            </div>
          </button>

          {/* Continue Button */}
          <button
            onClick={handleContinue}
            className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-4 px-6 rounded-xl transition-colors text-lg shadow-lg hover:shadow-xl"
          >
            Continue
          </button>
        </div>

        {/* Back Link */}
        <button
          onClick={() => router.back()}
          className="w-full text-center text-gray-500 hover:text-gray-700 transition-colors"
        >
          ← Back
        </button>
      </div>
    </div>
  );
}
