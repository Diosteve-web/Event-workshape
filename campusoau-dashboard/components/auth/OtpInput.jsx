"use client";

import { useRef } from "react";

export default function OtpInput({ value, onChange, disabled = false }) {
  const inputs = useRef([]);
  const digits = value.padEnd(6, "").slice(0, 6).split("");

  function updateDigit(index, character) {
    const next = digits.slice();
    next[index] = character;
    onChange(next.join("").replace(/\s/g, ""));
    if (character && index < 5) inputs.current[index + 1]?.focus();
  }

  function handlePaste(event) {
    const pasted = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;
    event.preventDefault();
    onChange(pasted);
    inputs.current[Math.min(pasted.length, 5)]?.focus();
  }

  return (
    <div className="flex items-center justify-between gap-2" role="group" aria-label="6-digit verification code">
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(element) => { inputs.current[index] = element; }}
          aria-label={`Code digit ${index + 1}`}
          autoComplete={index === 0 ? "one-time-code" : "off"}
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={1}
          value={digit}
          disabled={disabled}
          onPaste={handlePaste}
          onChange={(event) => {
            const character = event.target.value.replace(/\D/g, "").slice(-1);
            updateDigit(index, character);
          }}
          onKeyDown={(event) => {
            if (event.key === "Backspace" && !digit && index > 0) inputs.current[index - 1]?.focus();
            if (event.key === "ArrowLeft" && index > 0) inputs.current[index - 1]?.focus();
            if (event.key === "ArrowRight" && index < 5) inputs.current[index + 1]?.focus();
          }}
          className="h-14 min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 text-center text-xl font-bold text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100 disabled:opacity-50 sm:h-16 sm:text-2xl"
        />
      ))}
    </div>
  );
}
