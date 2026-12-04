"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

interface ConfirmPromptProps {
  message?: string;
  onConfirm: () => void;
  onClose: () => void;
  yesText?: string;
  noText?: string;
}

const ConfirmPrompt: React.FC<ConfirmPromptProps> = ({
  message = "Are you sure?",
  onConfirm,
  onClose,
  yesText = "Yes",
  noText = "No",
}) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Close on click outside or Escape
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        onClose();
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  if (!mounted) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#08240F]/50 backdrop-blur-sm px-4"
    >
      <div
        ref={modalRef}
        className="ngf-glass-panel p-6 rounded-2xl w-full max-w-sm text-center space-y-5 shadow-2xl"
      >
        <p className="text-[#0E2416] font-semibold">{message}</p>
        <div className="flex justify-center gap-3">
          <button
            type="button"
            onClick={onConfirm}
            className="bg-red-600 text-white px-5 py-2 rounded-xl font-semibold shadow-sm hover:bg-red-700 transition cursor-pointer"
          >
            {yesText}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="bg-white/85 border border-emerald-950/12 text-[#1E3B28] px-5 py-2 rounded-xl font-medium hover:bg-white transition cursor-pointer"
          >
            {noText}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default ConfirmPrompt;
