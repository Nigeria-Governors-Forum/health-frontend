"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast, { Toaster } from "react-hot-toast";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { Endpoints, httpClient } from "../api-client/src";

export interface OfficialUser {
  sub: number;
  id: number;
  email: string;
  username: string;
  role: string;
  roleLabel: string;
  portalView: string;
  defaultPage: string;
  state: string;
  organization: string | null;
  assignedSections: string[];
  isActive: boolean;
  lastLoginAt: string | null;
}

function extractApiErrorMessage(err: unknown): string {
  if (!(err instanceof Error)) return "Sign in failed. Please try again.";
  const raw = err.message.replace(/^API error \d+:\s*/, "");
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed?.message)) return parsed.message.join(", ");
    if (typeof parsed?.message === "string") return parsed.message;
  } catch {
    // Plain text message
  }
  return raw || "Invalid email or password.";
}

export default function OfficialLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const currentYear = new Date().getFullYear();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      const result = await httpClient.post<{
        access_token: string;
        user: OfficialUser;
      }>(Endpoints.auth.officialLogin, {
        email: email.trim(),
        password,
      });

      sessionStorage.setItem("token", result.access_token);
      sessionStorage.setItem("user", JSON.stringify(result.user));
      localStorage.setItem("token", result.access_token);
      localStorage.setItem("user", JSON.stringify(result.user));

      toast.success(
        `Signed in as ${result.user.username} (${result.user.roleLabel})`,
      );
      router.push("/official-portal");
    } catch (err) {
      const msg = extractApiErrorMessage(err);
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Toaster position="top-right" />
      <section className="min-h-screen grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] ngf-ambient-bg text-[#1C2421]">
        {/* Left photo panel matching SHP 2027 reference */}
        <div className="relative min-h-[320px] lg:min-h-screen bg-[#0B3D17] overflow-hidden">
          <Image
            src="/images/ngf-meeting.jpg"
            alt="Governors seated around the Nigeria Governors' Forum meeting table"
            fill
            priority
            className="object-cover scale-[1.02]"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(11,61,23,.20) 0%, rgba(11,61,23,.58) 48%, rgba(7,38,14,.95) 100%)",
            }}
          />
          <div className="absolute top-6 left-[clamp(24px,5vw,64px)] z-10 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/12 backdrop-blur-md px-3.5 py-1.5 text-xs font-bold tracking-wide text-[#F6DE9C] shadow-lg">
            <span className="h-2 w-2 rounded-full bg-[#F6DE9C]" />
            Nigeria Governors&apos; Forum · Official Portal
          </div>
          <div className="absolute left-[clamp(24px,5vw,64px)] right-[clamp(24px,5vw,64px)] bottom-[clamp(28px,6vh,64px)] z-10 text-white">
            <span className="block w-[72px] h-1 rounded-full bg-gradient-to-r from-[#F6DE9C] to-[#B8860B] mb-[18px]" />
            <h1 className="text-[clamp(34px,4.5vw,56px)] font-extrabold leading-[1.03] tracking-[-0.02em] drop-shadow-sm">
              State Health Profile{" "}
              <span className="text-[#F6DE9C]">{currentYear}</span>
            </h1>
            <p className="mt-3.5 text-base sm:text-[18px] max-w-[34em] text-[#E8F1EA] leading-relaxed">
              Data collection portal ({currentYear - 1} data). Confirm what NGF
              has pre-filled, complete what has changed, and send it through
              state &amp; NGF approvals.
            </p>
          </div>
        </div>

        {/* Right glassmorphism login panel */}
        <div className="relative flex flex-col justify-center p-[clamp(24px,5vw,64px)] overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#017F01]/12 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-8 h-72 w-72 rounded-full bg-[#F6DE9C]/45 blur-3xl"
          />
          <div className="relative z-10 w-full max-w-[460px] mx-auto ngf-glass-panel rounded-3xl p-6 sm:p-9">
            <Image
              src="/images/ngf-logo.png"
              alt="Nigeria Governors' Forum"
              width={260}
              height={76}
              priority
              className="w-[min(220px,68%)] h-auto mb-6"
            />

            <h2 className="text-[28px] font-extrabold text-[#0B3D17] leading-tight tracking-tight">
              Sign in
            </h2>
            <p className="text-[#55615B] mt-1.5 mb-6 text-[15px]">
              Enter your official credentials. Your role and state workspace are
              assigned automatically by the backend.
            </p>

            {errorMsg && (
              <div
                role="alert"
                className="mb-4 rounded-lg border border-[#C62828]/30 bg-[#FBE6E3] px-3.5 py-2.5 text-sm font-medium text-[#C62828]"
              >
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <label className="block">
                <span className="block font-semibold text-sm mb-1 text-[#1C2421]">
                  Email
                </span>
                <input
                  type="email"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@ngf.org.ng"
                  className="w-full min-h-[44px] rounded-lg border-[1.5px] border-[#D7DFD9] bg-white px-3 py-2.5 text-base text-[#1C2421] focus:border-[#017F01] focus:outline-none focus:ring-3 focus:ring-[#017F01]/15"
                />
              </label>

              <label className="block">
                <span className="block font-semibold text-sm mb-1 text-[#1C2421]">
                  Password
                </span>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full min-h-[44px] rounded-lg border-[1.5px] border-[#D7DFD9] bg-white px-3 py-2.5 pr-10 text-base text-[#1C2421] focus:border-[#017F01] focus:outline-none focus:ring-3 focus:ring-[#017F01]/15"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#55615B] hover:text-[#0B3D17] cursor-pointer"
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </label>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="submit"
                  disabled={loading}
                  className="min-h-[44px] rounded-[9px] bg-[#017F01] px-5 py-2.5 text-white font-bold transition hover:bg-[#016a01] disabled:bg-[#B9C4BD] disabled:cursor-not-allowed cursor-pointer"
                >
                  {loading ? "Signing in..." : "Sign in"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForgotModal(true)}
                  className="text-sm font-semibold text-[#017F01] underline underline-offset-3 hover:text-[#0B3D17] cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
            </form>

            <div className="mt-6 border-t border-[#D7DFD9] pt-4 text-[13px] text-[#55615B] space-y-2">
              <p>
                Authorized roles: DHPRS, MDA Officer, Honourable Commissioner
                for Health, NGF Health Team.
              </p>
              <p>
                Looking for the analytics dashboard?{" "}
                <Link
                  href="/"
                  className="font-semibold text-[#017F01] underline underline-offset-2 hover:text-[#0B3D17]"
                >
                  Return to Health Dashboard Login
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>

      {showForgotModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setShowForgotModal(false)}
        >
          <div
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl border border-[#D7DFD9]"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-[#0B3D17]">
              Password Reset Assistance
            </h3>
            <p className="mt-2 text-sm text-[#55615B] leading-relaxed">
              Official portal passwords are managed by the NGF Secretariat Health
              Team and your State Administrator. Contact NGF support to reset
              your credentials:
            </p>
            <div className="mt-3 rounded-lg bg-[#EEF6EC] p-3 text-sm text-[#1C2421] space-y-1">
              <p>
                <strong>Email:</strong> Info@ngf.org.ng
              </p>
              <p>
                <strong>Phone:</strong> +234 (0) 92920025, +234 (0) 92920026
              </p>
              <p>
                <strong>Office:</strong> 51, Lake Chad Crescent, Maitama, Abuja
              </p>
            </div>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                className="rounded-lg bg-[#017F01] px-4 py-2 text-sm font-bold text-white hover:bg-[#016a01] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
