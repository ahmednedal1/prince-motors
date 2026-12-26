"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { Vehicle } from "@/types/vehicle";

interface ToastItem {
  id: string;
  title: string;
  description?: string;
}

interface GarageContextValue {
  savedIds: string[];
  compareVehicles: Vehicle[];
  toggleSaved: (vehicle: Vehicle) => void;
  isSaved: (id: string) => boolean;
  toggleCompare: (vehicle: Vehicle) => void;
  isCompared: (id: string) => boolean;
  clearCompare: () => void;
  compareModalOpen: boolean;
  setCompareModalOpen: (open: boolean) => void;
  pushToast: (title: string, description?: string) => void;
}

const GarageContext = createContext<GarageContextValue | null>(null);

const SAVED_STORAGE_KEY = "pm_saved_vehicles_v1";

export function GarageProvider({ children }: { children: React.ReactNode }) {
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [compareVehicles, setCompareVehicles] = useState<Vehicle[]>([]);
  const [compareModalOpen, setCompareModalOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(SAVED_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setSavedIds(parsed);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const pushToast = useCallback((title: string, description?: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, title, description }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const toggleSaved = useCallback(
    (vehicle: Vehicle) => {
      setSavedIds((prev) => {
        const exists = prev.includes(vehicle.id);
        const next = exists
          ? prev.filter((item) => item !== vehicle.id)
          : [...prev, vehicle.id];
        try {
          window.localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage quota errors
        }
        pushToast(
          exists ? "Removed from Saved Garage" : "Saved to Your Garage",
          `${vehicle.year} ${vehicle.make} ${vehicle.model}`
        );
        return next;
      });
    },
    [pushToast]
  );

  const isSaved = useCallback(
    (id: string) => savedIds.includes(id),
    [savedIds]
  );

  const toggleCompare = useCallback(
    (vehicle: Vehicle) => {
      setCompareVehicles((prev) => {
        const exists = prev.some((v) => v.id === vehicle.id);
        if (exists) {
          pushToast(
            "Removed from Comparison",
            `${vehicle.year} ${vehicle.make} ${vehicle.model}`
          );
          return prev.filter((v) => v.id !== vehicle.id);
        }
        if (prev.length >= 3) {
          pushToast(
            "Comparison Limit Reached",
            "You can compare up to 3 vehicles side by side."
          );
          return prev;
        }
        pushToast(
          "Added to Side-by-Side Compare",
          `${vehicle.year} ${vehicle.make} ${vehicle.model}`
        );
        return [...prev, vehicle];
      });
    },
    [pushToast]
  );

  const isCompared = useCallback(
    (id: string) => compareVehicles.some((v) => v.id === id),
    [compareVehicles]
  );

  const clearCompare = useCallback(() => {
    setCompareVehicles([]);
    setCompareModalOpen(false);
  }, []);

  return (
    <GarageContext.Provider
      value={{
        savedIds,
        compareVehicles,
        toggleSaved,
        isSaved,
        toggleCompare,
        isCompared,
        clearCompare,
        compareModalOpen,
        setCompareModalOpen,
        pushToast,
      }}
    >
      {children}

      {/* Floating Luxury Toast Stack */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-6 right-6 z-[90] flex flex-col gap-2.5 max-w-sm"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-start gap-3 rounded-xl border border-[#b08831]/40 bg-white/95 px-4 py-3.5 shadow-[0_14px_38px_rgba(2,48,22,0.16)] backdrop-blur-md"
          >
            <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-[#b08831]" />
            <div>
              <p className="text-sm font-semibold text-[#023016]">
                {toast.title}
              </p>
              {toast.description ? (
                <p className="mt-0.5 text-xs text-[#43574b]">
                  {toast.description}
                </p>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </GarageContext.Provider>
  );
}

export function useGarage() {
  const ctx = useContext(GarageContext);
  if (!ctx) {
    throw new Error("useGarage must be used within GarageProvider");
  }
  return ctx;
}
