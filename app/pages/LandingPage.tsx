"use client";

import Image from "next/image";
import Link from "next/link";
import React from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";

export interface LandingPageProps {
  text?: string;
  fullscreen?: boolean;
  logoSrc?: string;
  copyRight?: boolean;
  username: string;
  password: string;
  onUsernameChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onPasswordChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  onGuestSignIn?: () => void;
  loading?: boolean;
  showPassword: boolean;
  setShowPassword: React.Dispatch<React.SetStateAction<boolean>>;
  usernameLabel?: string;
  passwordLabel?: string;
  submitLabel?: string;
}

const LandingPage: React.FC<LandingPageProps> = ({
  text,
  fullscreen,
  logoSrc = "/logo.png",
  copyRight,
  username,
  password,
  onUsernameChange,
  onPasswordChange,
  onSubmit,
  onGuestSignIn,
  loading = false,
  showPassword,
  setShowPassword,
  usernameLabel = "Username",
  passwordLabel = "Password",
  submitLabel = "Proceed",
}) => {
  const dateTime = new Date();
  const h3 = "/cover.png";

  return (
    <main className="min-h-screen w-full bg-[#062712] overflow-hidden shadow-xl grid grid-cols-1 relative">
      {/* Background Image */}
      <Image
        src={h3}
        alt=""
        fill
        priority
        aria-hidden="true"
        className="object-cover z-0 scale-[1.02]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[1] bg-gradient-to-br from-[#062712]/75 via-[#0B3D17]/55 to-[#041b0c]/85 backdrop-blur-[2px]"
      />

      {/* (Form) */}
      <div className="flex items-center md:justify-center px-4 py-6 md:px-10 relative z-10">
        <form
          onSubmit={onSubmit}
          className="w-full max-w-[430px] bg-white/88 backdrop-blur-2xl border border-white/80 shadow-[0_24px_64px_-12px_rgba(4,27,12,0.55),inset_0_1px_0_rgba(255,255,255,0.9)] px-6 py-7 md:px-9 md:py-9 rounded-3xl"
        >
          {/* Logo */}
          <div className="flex items-center justify-center mb-4">
            <Image
              src={logoSrc}
              alt="NGF Logo"
              width={100}
              height={50}
              className="w-24 object-contain"
              priority
            />
          </div>

          {/* Heading */}
          <h1 className="text-center mb-5">
            <span className="block text-lg md:text-2xl font-bold text-[#333333] mb-1">
              Welcome to the
            </span>
            <span className="block text-white text-sm md:text-lg font-semibold bg-[#00652E] rounded-xl py-3 px-2">
              {text}
            </span>
          </h1>

          {/* Divider */}
          <div className="flex items-center justify-center mb-4">
            <hr className="flex-1 border-gray-300" />
            <span className="px-2 text-xs md:text-sm text-[#00A141] whitespace-nowrap">
              Login with your Credentials
            </span>
            <hr className="flex-1 border-gray-300" />
          </div>

          {/* Username */}
          <div className="mb-4">
            <label
              htmlFor="landing-username"
              className="block text-sm font-medium text-[#333333] mb-1"
            >
              {usernameLabel}
            </label>
            <input
              id="landing-username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={onUsernameChange}
              placeholder="@ Username"
              className="w-full p-3 rounded-md border border-[#C2C2C2] text-black focus:outline-none focus:ring-2 focus:ring-green-400"
            />
          </div>

          {/* Password */}
          <div className="mb-6 relative">
            <label
              htmlFor="landing-password"
              className="block text-sm font-medium text-[#333333] mb-1"
            >
              {passwordLabel}
            </label>
            <input
              id="landing-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={onPasswordChange}
              placeholder="🔐 Password"
              className="w-full p-3 pr-10 rounded-md border border-[#C2C2C2] text-black focus:outline-none focus:ring-2 focus:ring-green-400"
            />

            {/* Toggle Icon */}
            <button
              type="button"
              aria-label={showPassword ? "Hide passcode" : "Show passcode"}
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute top-9 right-3 cursor-pointer text-[#C2C2C2] hover:text-[#55615B]"
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </button>
          </div>

          <div className="flex items-center gap-2 rounded-xl mb-5">
            <input
              type="checkbox"
              id="keepLoggedIn"
              className="w-4 h-4 accent-green-600 cursor-pointer"
            />

            <label
              htmlFor="keepLoggedIn"
              className="text-[#858585] text-sm cursor-pointer"
            >
              Keep me logged in
            </label>
          </div>

          {/* Button */}
          <button
            type="submit"
            disabled={loading}
            className={`w-full py-2 rounded-lg text-md font-semibold transition duration-200 ${loading
              ? "bg-[#00A141] cursor-not-allowed"
              : "bg-green-600 hover:bg-green-700 text-white"
              }`}
          >
            {loading ? "Processing..." : submitLabel}
          </button>

          {/* Footer */}
          {copyRight && (
            <div className="mx-auto">
              <p className="text-xs text-center text-[#333333] mt-6">
                &copy; {dateTime.getFullYear()} NGF
              </p>
              <div className="mt-2 flex flex-col items-center gap-1.5 text-center">
                {onGuestSignIn && (
                  <button
                    type="button"
                    onClick={onGuestSignIn}
                    className="text-sm font-semibold text-[#00A141] hover:underline cursor-pointer"
                  >
                    sign in as a guest
                  </button>
                )}
                <Link
                  href="/official-login"
                  className="text-xs font-semibold text-[#0B3D17] hover:text-[#00A141] hover:underline"
                >
                  Official Login
                </Link>
              </div>
            </div>
          )}
        </form>
      </div>
    </main>
  );
};

export default LandingPage;