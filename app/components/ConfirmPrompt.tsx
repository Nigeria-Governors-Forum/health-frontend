import React, { useEffect, useRef } from "react";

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
  yesText = 'Yes',
  noText = 'No',
}) => {
  const modalRef = useRef<HTMLDivElement>(null);

  // Close on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#08240F]/45 backdrop-blur-xs px-4">
      <div
        ref={modalRef}
        className="ngf-glass-panel p-6 rounded-2xl w-full max-w-sm text-center space-y-5"
      >
        <p className="text-[#0E2416] font-semibold">{message}</p>
        <div className="flex justify-center gap-3">
          <button
            onClick={onConfirm}
            className="bg-red-600 text-white px-5 py-2 rounded-xl font-semibold shadow-sm hover:bg-red-700 transition cursor-pointer"
          >
            {yesText}
          </button>
          <button
            onClick={onClose}
            className="bg-white/80 border border-emerald-950/12 text-[#1E3B28] px-5 py-2 rounded-xl font-medium hover:bg-white transition cursor-pointer"
          >
            {noText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmPrompt;
