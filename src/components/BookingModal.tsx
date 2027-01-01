"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, CheckCircle2 } from "lucide-react";
import { BRAND, FLOORS, STATUS_COLORS } from "@/data/colosseum";

interface BookingModalProps {
  isOpen: boolean;
  defaultFloor?: number;
  onClose: () => void;
}

const RESIDENCE_OPTIONS = [
  "4 BHK (1,603 sq ft)",
  "3 BHK L T3 (1,331 sq ft)",
  "3 BHK L T4 (1,394 sq ft)",
  "4 BHK Garden (1,928 sq ft)",
];

export function BookingModal({ isOpen, defaultFloor = 27, onClose }: BookingModalProps) {
  const [floorNum, setFloorNum] = useState(defaultFloor);
  const [residence, setResidence] = useState(RESIDENCE_OPTIONS[0]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [date, setDate] = useState("2026-12-30");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setFloorNum(defaultFloor);
  }, [defaultFloor]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  const floorObj = FLOORS.find((f) => f.floor === floorNum) ?? FLOORS[0];

  const handleClose = () => {
    setSubmitted(false);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Book a viewing"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/75 p-4 backdrop-blur-md"
          onClick={handleClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel relative w-full max-w-md rounded-2xl p-6 text-ivory"
          >
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close booking dialog"
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-ivory/75 hover:bg-white/15 hover:text-ivory"
            >
              <X className="h-4 w-4" />
            </button>

            {submitted ? (
              <div className="py-8 text-center">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#7ee0a8]/15 text-[#7ee0a8]">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <h3 className="font-serif text-3xl font-medium">Visit Requested</h3>
                <p className="mt-2 text-xs leading-relaxed text-ivory/70">
                  Thank you{name ? `, ${name}` : ""}. Our team will contact {phone} to confirm your private viewing for{" "}
                  <span className="text-ivory">Floor {floorNum} · {residence}</span> on {date}.
                </p>
                <p className="mt-3 text-[10.5px] text-ivory/45">
                  Demo mode — connect to your CRM or email endpoint before launch.
                </p>
                <button
                  type="button"
                  onClick={handleClose}
                  className="mt-5 rounded-full bg-white px-5 py-2 text-[11px] font-semibold text-[#11151d]"
                >
                  Done
                </button>
              </div>
            ) : (
              <>
                <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#f0cf8e]">
                  {BRAND.partners}
                </div>
                <h2 className="mt-1 font-serif text-3xl font-medium">Book a Private Viewing</h2>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setSubmitted(true);
                  }}
                  className="mt-5 space-y-3"
                >
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-ivory/60">
                        Floor
                      </label>
                      <select
                        value={floorNum}
                        onChange={(e) => setFloorNum(Number(e.target.value))}
                        className="w-full rounded-lg border border-white/15 bg-[#15181f] px-2.5 py-2 text-xs text-ivory outline-none focus:border-[#f0cf8e]"
                      >
                        {FLOORS.map((f) => (
                          <option key={f.floor} value={f.floor}>
                            Floor {f.floor} ({f.status})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-ivory/60">
                        Residence
                      </label>
                      <select
                        value={residence}
                        onChange={(e) => setResidence(e.target.value)}
                        className="w-full rounded-lg border border-white/15 bg-[#15181f] px-2.5 py-2 text-xs text-ivory outline-none focus:border-[#f0cf8e]"
                      >
                        {RESIDENCE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Live status pill */}
                  <div className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-[11px]">
                    <span className="text-ivory/80">{residence}</span>
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <span className={`h-1.5 w-1.5 rounded-full ${STATUS_COLORS[floorObj.status].dot}`} />
                      <span className={STATUS_COLORS[floorObj.status].text}>{floorObj.status}</span>
                    </span>
                  </div>

                  <div>
                    <label className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-ivory/60">
                      Full name
                    </label>
                    <input
                      required
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full rounded-lg border border-white/15 bg-white/[0.04] px-3 py-2 text-xs text-ivory placeholder:text-ivory/35 outline-none focus:border-[#f0cf8e]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-ivory/60">
                        Phone number
                      </label>
                      <input
                        required
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98XXX XXXXX"
                        className="w-full rounded-lg border border-white/15 bg-white/[0.04] px-3 py-2 text-xs text-ivory placeholder:text-ivory/35 outline-none focus:border-[#f0cf8e]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-ivory/60">
                        Preferred visit date
                      </label>
                      <input
                        required
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="w-full rounded-lg border border-white/15 bg-white/[0.04] px-3 py-2 text-xs text-ivory outline-none focus:border-[#f0cf8e]"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="mt-1 w-full rounded-full bg-white py-2.5 text-[11px] font-semibold tracking-[0.06em] text-[#11151d] transition hover:bg-champagne-light"
                  >
                    Request Private Visit
                  </button>
                </form>

                <div className="mt-4 text-center text-[10.5px] text-ivory/50">
                  {BRAND.phone} · {BRAND.website}
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
