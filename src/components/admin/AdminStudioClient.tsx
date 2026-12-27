"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Car,
  Check,
  DollarSign,
  ExternalLink,
  Inbox,
  LayoutDashboard,
  LogOut,
  Pencil,
  Plus,
  Save,
  Search,
  Settings,
  Star,
  Trash2,
  UploadCloud,
  Wrench,
} from "lucide-react";
import type { Vehicle } from "@/types/vehicle";
import type { AdminLead, LeadCategory, LeadStatus, SiteSettings } from "@/types/site";
import type { MaintenanceService } from "@/types/maintenance";
import { formatCurrency, formatNumber } from "@/lib/dealership";
import { VehicleEditorModal } from "@/components/admin/VehicleEditorModal";

type AdminTab =
  | "overview"
  | "inventory"
  | "maintenance"
  | "settings"
  | "reviews"
  | "leads";

interface AdminReview {
  id: string;
  authorName: string;
  city: string;
  vehiclePurchased: string;
  rating: number;
  quote: string;
  source: string;
  published?: boolean;
}

interface AdminStudioClientProps {
  ownerEmail: string;
  storageMode: "supabase" | "local";
  initialVehicles: Vehicle[];
  initialSettings: SiteSettings;
  initialReviews: AdminReview[];
  initialLeads: AdminLead[];
  initialMaintenanceServices: MaintenanceService[];
}

export function AdminStudioClient({
  ownerEmail,
  storageMode,
  initialVehicles,
  initialSettings,
  initialReviews,
  initialLeads,
  initialMaintenanceServices,
}: AdminStudioClientProps) {
  const router = useRouter();
  const videoUploadRef = useRef<HTMLInputElement | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>("inventory");
  const [vehicles, setVehicles] = useState<Vehicle[]>(initialVehicles);
  const [maintenanceServices, setMaintenanceServices] = useState<
    MaintenanceService[]
  >(initialMaintenanceServices);
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [reviews, setReviews] = useState<AdminReview[]>(initialReviews);
  const [leads, setLeads] = useState<AdminLead[]>(initialLeads);

  // Inventory filters & inline price state
  const [invSearch, setInvSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null | undefined>(
    undefined
  ); // undefined=closed, null=new, Vehicle=edit
  const [inlinePrices, setInlinePrices] = useState<
    Record<string, { price: string; originalPrice: string }>
  >({});

  // CMS save state
  const [savingSettings, setSavingSettings] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);

  // Review composer
  const [newRevAuthor, setNewRevAuthor] = useState("");
  const [newRevCity, setNewRevCity] = useState("Mississauga, ON");
  const [newRevVehicle, setNewRevVehicle] = useState("2024 Ford F-150 Raptor");
  const [newRevQuote, setNewRevQuote] = useState("");

  // Leads filter
  const [leadFilter, setLeadFilter] = useState<"all" | LeadCategory>("all");

  // Status banner
  const [notice, setNotice] = useState<string | null>(null);

  const showNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 3500);
  };

  const handleSignOut = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    router.push("/admin/login");
    router.refresh();
  };

  // KPI metrics
  const metrics = useMemo(() => {
    const active = vehicles.filter((v) => v.status === "available");
    const totalValue = active.reduce((acc, v) => acc + v.price, 0);
    const avgPrice = active.length > 0 ? Math.round(totalValue / active.length) : 0;
    const unreadLeads = leads.filter((l) => l.status === "new").length;
    return {
      activeCount: active.length,
      totalCount: vehicles.length,
      totalValue,
      avgPrice,
      unreadLeads,
    };
  }, [vehicles, leads]);

  const filteredVehicles = useMemo(() => {
    const q = invSearch.trim().toLowerCase();
    return vehicles.filter((v) => {
      if (statusFilter !== "all" && v.status !== statusFilter) return false;
      if (!q) return true;
      return `${v.year} ${v.make} ${v.model} ${v.stockNumber} ${v.vin}`
        .toLowerCase()
        .includes(q);
    });
  }, [vehicles, invSearch, statusFilter]);

  const handleInlinePriceSave = async (v: Vehicle) => {
    const draft = inlinePrices[v.id];
    if (!draft) return;
    const nextPrice = Number(draft.price);
    const nextOrig = draft.originalPrice ? Number(draft.originalPrice) : null;
    if (!nextPrice || nextPrice <= 0) return;

    const res = await fetch("/api/admin/vehicles", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: v.id,
        price: nextPrice,
        originalPrice: nextOrig,
      }),
    });
    const data = await res.json();
    if (res.ok && data.ok) {
      setVehicles((prev) =>
        prev.map((item) => (item.id === v.id ? data.vehicle : item))
      );
      setInlinePrices((prev) => {
        const copy = { ...prev };
        delete copy[v.id];
        return copy;
      });
      showNotice(`Updated price for ${v.year} ${v.make} ${v.model} to ${formatCurrency(nextPrice)}`);
    }
  };

  const handleQuickPatchVehicle = async (
    v: Vehicle,
    patch: Partial<Vehicle>,
    label: string
  ) => {
    const res = await fetch("/api/admin/vehicles", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: v.id, ...patch }),
    });
    const data = await res.json();
    if (res.ok && data.ok) {
      setVehicles((prev) =>
        prev.map((item) => (item.id === v.id ? data.vehicle : item))
      );
      showNotice(label);
    }
  };

  const handleDeleteVehicle = async (v: Vehicle) => {
    const confirmed = window.confirm(
      `Remove ${v.year} ${v.make} ${v.model} (${v.stockNumber}) from showroom inventory?`
    );
    if (!confirmed) return;

    const res = await fetch(
      `/api/admin/vehicles?id=${encodeURIComponent(v.id)}`,
      { method: "DELETE" }
    );
    const data = await res.json();
    if (res.ok && data.ok) {
      setVehicles((prev) => prev.filter((item) => item.id !== v.id));
      showNotice(`Removed ${v.year} ${v.make} ${v.model}`);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setSettings(data.settings);
        showNotice("All site settings saved & published live!");
      }
    } finally {
      setSavingSettings(false);
    }
  };

  const handleVideoUpload = async (files: FileList | null) => {
    if (!files || !files[0]) return;
    setUploadingVideo(true);
    try {
      const fd = new FormData();
      fd.append("file", files[0]);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.ok) {
        setSettings((prev) => ({ ...prev, introVideoUrl: data.url }));
        showNotice("Uploaded intro video! Click Save Settings to publish live.");
      }
    } finally {
      setUploadingVideo(false);
    }
  };

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRevAuthor.trim() || !newRevQuote.trim()) return;
    const res = await fetch("/api/admin/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        authorName: newRevAuthor,
        city: newRevCity,
        vehiclePurchased: newRevVehicle,
        rating: 5,
        quote: newRevQuote,
        published: true,
      }),
    });
    const data = await res.json();
    if (res.ok && data.ok) {
      setReviews((prev) => [data.review, ...prev]);
      setNewRevAuthor("");
      setNewRevQuote("");
      showNotice("Published new client review!");
    }
  };

  const handleDeleteReview = async (id: string) => {
    const res = await fetch(`/api/admin/reviews?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setReviews((prev) => prev.filter((r) => r.id !== id));
      showNotice("Deleted review.");
    }
  };

  const handleUpdateLeadStatus = async (lead: AdminLead, status: LeadStatus) => {
    const res = await fetch("/api/admin/leads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: lead.id, category: lead.category, status }),
    });
    if (res.ok) {
      setLeads((prev) =>
        prev.map((l) => (l.id === lead.id ? { ...l, status } : l))
      );
      showNotice(`Lead marked as ${status}.`);
    }
  };

  const handleDeleteLead = async (lead: AdminLead) => {
    const res = await fetch(
      `/api/admin/leads?id=${encodeURIComponent(lead.id)}&category=${encodeURIComponent(lead.category)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setLeads((prev) => prev.filter((l) => l.id !== lead.id));
      showNotice("Lead deleted.");
    }
  };

  const handleSaveMaintenanceService = async (srv: MaintenanceService) => {
    const res = await fetch("/api/admin/maintenance", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(srv),
    });
    if (res.ok) {
      showNotice(`Saved maintenance pricing for ${srv.title}`);
    }
  };

  const visibleLeads = useMemo(
    () =>
      leadFilter === "all"
        ? leads
        : leads.filter((l) => l.category === leadFilter),
    [leads, leadFilter]
  );

  return (
    <div className="flex min-h-screen bg-[#f7f9f7] text-[#0a1d12]">
      {/* Left Fixed British Racing Green Sidebar */}
      <aside className="pm-emerald-gradient hidden w-64 shrink-0 flex-col justify-between border-r border-[#b08831]/35 p-5 text-white lg:flex">
        <div>
          <div className="flex items-center gap-3 border-b border-white/15 pb-5">
            <img
              src="/images/prince-motors-logo-light.png"
              alt="Prince Motors"
              className="h-11 w-auto object-contain"
            />
            <div>
              <p className="text-[10px] font-bold tracking-[0.2em] text-[#e2c069] uppercase">
                Owner Studio
              </p>
              <p className="text-xs font-semibold text-white/90">
                {storageMode === "supabase" ? "Supabase Live" : "Local Studio"}
              </p>
            </div>
          </div>

          <nav className="mt-6 space-y-1.5">
            {(
              [
                ["overview", "Overview", LayoutDashboard, null],
                ["inventory", "Inventory & Pricing", Car, vehicles.length],
                ["maintenance", "Maintenance Pricing", Wrench, maintenanceServices.length],
                ["settings", "Site Content & CMS", Settings, null],
                ["reviews", "Client Reviews", Star, reviews.length],
                ["leads", "Concierge CRM Leads", Inbox, metrics.unreadLeads || null],
              ] as const
            ).map(([key, label, Icon, badge]) => {
              const active = activeTab === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveTab(key)}
                  className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-bold transition ${
                    active
                      ? "bg-[#b08831] text-white shadow-md"
                      : "text-white/80 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4" />
                    {label}
                  </span>
                  {badge ? (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10.5px] font-extrabold ${
                        active
                          ? "bg-[#023016] text-[#e2c069]"
                          : "bg-white/15 text-[#e2c069]"
                      }`}
                    >
                      {badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 border-t border-white/15 pt-4">
          <p className="truncate px-2 text-[11px] text-white/65">{ownerEmail}</p>
          <Link
            href="/"
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 py-2.5 text-xs font-bold text-white hover:border-[#e2c069]"
          >
            <ExternalLink className="h-3.5 w-3.5 text-[#e2c069]" />
            View Live Website
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            className="flex w-full items-center justify-center gap-2 rounded-xl py-2 text-xs font-semibold text-white/75 hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col overflow-x-hidden">
        {/* Top Bar (Mobile Nav + Global Quick Action) */}
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-[#e1e8e3] bg-white px-5 py-3.5 sm:px-8">
          <div className="flex items-center gap-3">
            <h1 className="font-serif text-2xl font-bold text-[#023016]">
              {activeTab === "overview" && "Executive Dashboard"}
              {activeTab === "inventory" && "Inventory & Pricing Manager"}
              {activeTab === "maintenance" && "Maintenance & Auto Care Pricing"}
              {activeTab === "settings" && "Full-Site Content & Settings CMS"}
              {activeTab === "reviews" && "Verified Client Reviews"}
              {activeTab === "leads" && "Concierge Leads CRM"}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Mobile quick tab switcher */}
            <select
              aria-label="Switch admin section"
              value={activeTab}
              onChange={(e) => setActiveTab(e.target.value as AdminTab)}
              className="rounded-full border border-[#e1e8e3] bg-[#f7f9f7] px-3 py-2 text-xs font-bold text-[#023016] lg:hidden"
            >
              <option value="overview">Overview</option>
              <option value="inventory">Inventory ({vehicles.length})</option>
              <option value="maintenance">Maintenance ({maintenanceServices.length})</option>
              <option value="settings">Site Settings CMS</option>
              <option value="reviews">Reviews ({reviews.length})</option>
              <option value="leads">Leads ({leads.length})</option>
            </select>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#e1e8e3] bg-white px-4 py-2 text-xs font-bold text-[#023016] hover:border-[#b08831]"
            >
              <ExternalLink className="h-3.5 w-3.5 text-[#b08831]" />
              Live Site
            </Link>

            <button
              type="button"
              onClick={() => setEditingVehicle(null)}
              className="pm-gold-shimmer inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-extrabold text-white shadow-sm"
            >
              <Plus className="h-4 w-4" />
              Add Vehicle
            </button>
          </div>
        </header>

        {/* Live Save Notice Toast */}
        {notice ? (
          <div className="mx-5 mt-4 flex items-center gap-2 rounded-2xl border border-[#b08831]/45 bg-[#fbf6e9] px-4 py-3 text-xs font-bold text-[#023016] sm:mx-8">
            <Check className="h-4 w-4 text-[#023016]" />
            <span>{notice}</span>
          </div>
        ) : null}

        <div className="flex-1 p-5 sm:p-8">
          {/* ================================================================
              TAB 1: EXECUTIVE OVERVIEW
             ================================================================ */}
          {activeTab === "overview" ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  {
                    label: "Active Showroom Vehicles",
                    value: `${metrics.activeCount} / ${metrics.totalCount}`,
                    sub: "Published on storefront",
                  },
                  {
                    label: "Total Active Lot Value",
                    value: formatCurrency(metrics.totalValue),
                    sub: "Combined CAD asking price",
                  },
                  {
                    label: "Average Vehicle Price",
                    value: formatCurrency(metrics.avgPrice),
                    sub: "Across available units",
                  },
                  {
                    label: "New Unread Leads",
                    value: String(metrics.unreadLeads),
                    sub: `${leads.length} total CRM records`,
                  },
                ].map((k) => (
                  <div
                    key={k.label}
                    className="rounded-2xl border border-[#e1e8e3] bg-white p-5 shadow-xs"
                  >
                    <p className="text-[11px] font-bold tracking-wider text-[#6b7d72] uppercase">
                      {k.label}
                    </p>
                    <p className="mt-2 font-serif text-3xl font-bold text-[#023016] tabular-nums">
                      {k.value}
                    </p>
                    <p className="mt-1 text-xs text-[#b08831]">{k.sub}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="rounded-3xl border border-[#e1e8e3] bg-white p-6">
                  <div className="flex items-center justify-between">
                    <h2 className="font-serif text-2xl font-bold text-[#023016]">
                      Quick Owner Actions
                    </h2>
                  </div>
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => setEditingVehicle(null)}
                      className="rounded-2xl border border-[#e1e8e3] bg-[#f7f9f7] p-4 text-left hover:border-[#b08831]"
                    >
                      <Plus className="h-5 w-5 text-[#b08831]" />
                      <p className="mt-2 text-sm font-bold text-[#023016]">
                        Add New Car to Lot
                      </p>
                      <p className="text-xs text-[#6b7d72]">
                        Photos, specs, pricing &amp; badges
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("inventory")}
                      className="rounded-2xl border border-[#e1e8e3] bg-[#f7f9f7] p-4 text-left hover:border-[#b08831]"
                    >
                      <DollarSign className="h-5 w-5 text-[#b08831]" />
                      <p className="mt-2 text-sm font-bold text-[#023016]">
                        Quick-Edit Car Prices
                      </p>
                      <p className="text-xs text-[#6b7d72]">
                        Inline pricing &amp; Sold status
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("settings")}
                      className="rounded-2xl border border-[#e1e8e3] bg-[#f7f9f7] p-4 text-left hover:border-[#b08831]"
                    >
                      <Settings className="h-5 w-5 text-[#b08831]" />
                      <p className="mt-2 text-sm font-bold text-[#023016]">
                        Edit Website Copy &amp; Hours
                      </p>
                      <p className="text-xs text-[#6b7d72]">
                        Phone, hero, video, APR &amp; HST
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("leads")}
                      className="rounded-2xl border border-[#e1e8e3] bg-[#f7f9f7] p-4 text-left hover:border-[#b08831]"
                    >
                      <Inbox className="h-5 w-5 text-[#b08831]" />
                      <p className="mt-2 text-sm font-bold text-[#023016]">
                        Open Leads Inbox
                      </p>
                      <p className="text-xs text-[#6b7d72]">
                        Financing, inquiries &amp; trade-ins
                      </p>
                    </button>
                  </div>
                </div>

                <div className="rounded-3xl border border-[#e1e8e3] bg-white p-6">
                  <div className="flex items-center justify-between">
                    <h2 className="font-serif text-2xl font-bold text-[#023016]">
                      Latest Incoming Leads
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab("leads")}
                      className="text-xs font-bold text-[#b08831] hover:text-[#023016]"
                    >
                      View All →
                    </button>
                  </div>
                  <div className="mt-4 divide-y divide-[#eff3f0]">
                    {leads.slice(0, 4).map((l) => (
                      <div key={l.id} className="flex items-center justify-between py-3">
                        <div>
                          <p className="text-sm font-bold text-[#023016]">{l.name}</p>
                          <p className="text-xs text-[#6b7d72]">{l.summary}</p>
                        </div>
                        <span className="rounded-full bg-[#fbf6e9] px-2.5 py-1 text-[10.5px] font-bold text-[#023016] uppercase">
                          {l.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          {/* ================================================================
              TAB 2: INVENTORY & PRICING MANAGER (ADD / EDIT / INLINE PRICE / DELETE)
             ================================================================ */}
          {activeTab === "inventory" ? (
            <div className="space-y-5">
              {/* Toolbar */}
              <div className="flex flex-col gap-3 rounded-2xl border border-[#e1e8e3] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1 sm:max-w-sm">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b7d72]" />
                  <input
                    type="text"
                    value={invSearch}
                    onChange={(e) => setInvSearch(e.target.value)}
                    placeholder="Search make, model, stock #, VIN..."
                    className="w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] py-2.5 pl-10 pr-4 text-sm text-[#023016] outline-none focus:border-[#b08831] focus:bg-white"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {["all", "available", "pending", "sold"].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatusFilter(st)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-bold capitalize transition ${
                        statusFilter === st
                          ? "bg-[#023016] text-white"
                          : "bg-[#f7f9f7] text-[#43574b] hover:text-[#023016]"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Inventory Table */}
              <div className="overflow-hidden rounded-3xl border border-[#e1e8e3] bg-white shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-[#e1e8e3] bg-[#f7f9f7] text-[11px] font-bold tracking-wider text-[#6b7d72] uppercase">
                      <tr>
                        <th className="px-5 py-3.5">Vehicle</th>
                        <th className="px-4 py-3.5">Pricing (Quick Edit CAD)</th>
                        <th className="px-4 py-3.5">Status</th>
                        <th className="px-4 py-3.5 text-center">Featured</th>
                        <th className="px-5 py-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#eff3f0]">
                      {filteredVehicles.map((v) => {
                        const draft = inlinePrices[v.id];
                        const priceVal = draft ? draft.price : String(v.price);
                        const origVal = draft
                          ? draft.originalPrice
                          : v.originalPrice
                            ? String(v.originalPrice)
                            : "";
                        const isDirty = Boolean(draft);

                        return (
                          <tr key={v.id} className="hover:bg-[#fafcfa]">
                            <td className="px-5 py-3.5">
                              <div className="flex items-center gap-3.5">
                                <img
                                  src={v.images[0]}
                                  alt={`${v.year} ${v.make} ${v.model}`}
                                  className="h-14 w-20 shrink-0 rounded-xl border border-[#e1e8e3] object-cover"
                                />
                                <div>
                                  <p className="font-bold text-[#023016]">
                                    {v.year} {v.make} {v.model}
                                  </p>
                                  <p className="text-xs text-[#6b7d72]">
                                    {v.stockNumber} • {formatNumber(v.mileage)} km • {v.bodyStyle}
                                  </p>
                                </div>
                              </div>
                            </td>

                            <td className="px-4 py-3.5">
                              <div className="flex items-center gap-2">
                                <div>
                                  <input
                                    type="number"
                                    aria-label={`Sale price for ${v.year} ${v.make} ${v.model}`}
                                    value={priceVal}
                                    onChange={(e) =>
                                      setInlinePrices((prev) => ({
                                        ...prev,
                                        [v.id]: {
                                          price: e.target.value,
                                          originalPrice: origVal,
                                        },
                                      }))
                                    }
                                    className="w-28 rounded-lg border border-[#e1e8e3] bg-[#f7f9f7] px-2.5 py-1.5 text-sm font-extrabold text-[#023016] tabular-nums focus:border-[#b08831] focus:bg-white"
                                  />
                                  <input
                                    type="number"
                                    aria-label={`Original price for ${v.year} ${v.make} ${v.model}`}
                                    placeholder="Was $"
                                    value={origVal}
                                    onChange={(e) =>
                                      setInlinePrices((prev) => ({
                                        ...prev,
                                        [v.id]: {
                                          price: priceVal,
                                          originalPrice: e.target.value,
                                        },
                                      }))
                                    }
                                    className="mt-1 block w-28 rounded-lg border border-[#e1e8e3] bg-white px-2.5 py-1 text-[11px] text-[#6b7d72] tabular-nums focus:border-[#b08831]"
                                  />
                                </div>
                                {isDirty ? (
                                  <button
                                    type="button"
                                    onClick={() => handleInlinePriceSave(v)}
                                    title="Save Price"
                                    className="flex h-8 w-8 items-center justify-center rounded-full bg-[#023016] text-[#e2c069] shadow-sm hover:bg-[#064b24]"
                                  >
                                    <Check className="h-4 w-4" />
                                  </button>
                                ) : null}
                              </div>
                            </td>

                            <td className="px-4 py-3.5">
                              <select
                                aria-label={`Status for ${v.year} ${v.make} ${v.model}`}
                                value={v.status}
                                onChange={(e) =>
                                  handleQuickPatchVehicle(
                                    v,
                                    { status: e.target.value as Vehicle["status"] },
                                    `Marked ${v.year} ${v.make} ${v.model} as ${e.target.value}`
                                  )
                                }
                                className={`rounded-full border px-3 py-1 text-xs font-bold capitalize outline-none ${
                                  v.status === "available"
                                    ? "border-[#023016]/25 bg-[#e9f1ec] text-[#023016]"
                                    : v.status === "pending"
                                      ? "border-[#b08831]/40 bg-[#fbf6e9] text-[#8f6c23]"
                                      : "border-red-200 bg-red-50 text-red-700"
                                }`}
                              >
                                <option value="available">Available</option>
                                <option value="pending">Pending</option>
                                <option value="sold">Sold</option>
                              </select>
                            </td>

                            <td className="px-4 py-3.5 text-center">
                              <button
                                type="button"
                                onClick={() =>
                                  handleQuickPatchVehicle(
                                    v,
                                    { featured: !v.featured },
                                    v.featured
                                      ? `Removed ${v.model} from Featured`
                                      : `Featured ${v.model} on Homepage`
                                  )
                                }
                                aria-label="Toggle featured"
                                className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition ${
                                  v.featured
                                    ? "bg-[#fbf6e9] text-[#b08831]"
                                    : "text-[#c8d4cc] hover:text-[#b08831]"
                                }`}
                              >
                                <Star
                                  className={`h-4 w-4 ${v.featured ? "fill-[#b08831]" : ""}`}
                                />
                              </button>
                            </td>

                            <td className="px-5 py-3.5 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setEditingVehicle(v)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-[#e1e8e3] bg-white px-3 py-1.5 text-xs font-bold text-[#023016] hover:border-[#023016]"
                                >
                                  <Pencil className="h-3.5 w-3.5 text-[#b08831]" />
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteVehicle(v)}
                                  aria-label={`Delete ${v.year} ${v.make} ${v.model}`}
                                  className="inline-flex items-center justify-center rounded-lg border border-[#e1e8e3] bg-white p-1.5 text-[#6b7d72] hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : null}

          {/* ================================================================
              TAB 2B: MAINTENANCE SERVICES & PRICING EDITOR
             ================================================================ */}
          {activeTab === "maintenance" ? (
            <div className="max-w-5xl space-y-4">
              <p className="text-sm text-[#43574b]">
                Edit any of the 10 Prince Auto Care maintenance service prices, descriptions, or notes — updates publish live to the homepage and <code>/maintenance</code>.
              </p>
              <div className="space-y-3">
                {maintenanceServices.map((srv, idx) => (
                  <div
                    key={srv.id}
                    className="rounded-2xl border border-[#e1e8e3] bg-white p-5 shadow-xs"
                  >
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-center">
                      <div className="sm:col-span-4">
                        <span className="text-[10.5px] font-bold tracking-wider text-[#b08831] uppercase">
                          {srv.number} • {srv.category}
                        </span>
                        <input
                          type="text"
                          value={srv.title}
                          onChange={(e) => {
                            const next = [...maintenanceServices];
                            next[idx] = { ...next[idx], title: e.target.value };
                            setMaintenanceServices(next);
                          }}
                          className="mt-1 w-full rounded-lg border border-[#e1e8e3] bg-[#f7f9f7] px-3 py-1.5 text-sm font-bold text-[#023016]"
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <label className="block text-[10px] font-bold text-[#6b7d72] uppercase">
                          Displayed Price Label
                        </label>
                        <input
                          type="text"
                          value={srv.priceDisplay}
                          onChange={(e) => {
                            const next = [...maintenanceServices];
                            next[idx] = {
                              ...next[idx],
                              priceDisplay: e.target.value,
                            };
                            setMaintenanceServices(next);
                          }}
                          className="mt-1 w-full rounded-lg border border-[#e1e8e3] bg-[#fbf6e9] px-3 py-1.5 text-sm font-extrabold text-[#023016]"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[10px] font-bold text-[#6b7d72] uppercase">
                          Base $ (CAD)
                        </label>
                        <input
                          type="number"
                          value={srv.basePrice}
                          onChange={(e) => {
                            const next = [...maintenanceServices];
                            next[idx] = {
                              ...next[idx],
                              basePrice: Number(e.target.value),
                            };
                            setMaintenanceServices(next);
                          }}
                          className="mt-1 w-full rounded-lg border border-[#e1e8e3] bg-[#f7f9f7] px-3 py-1.5 text-sm font-bold text-[#023016]"
                        />
                      </div>
                      <div className="flex items-end justify-end sm:col-span-3">
                        <button
                          type="button"
                          onClick={() => handleSaveMaintenanceService(srv)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#023016] px-5 py-2 text-xs font-bold text-white hover:bg-[#064b24]"
                        >
                          <Save className="h-3.5 w-3.5 text-[#e2c069]" />
                          Save Service
                        </button>
                      </div>
                    </div>
                    <input
                      type="text"
                      value={srv.description}
                      onChange={(e) => {
                        const next = [...maintenanceServices];
                        next[idx] = {
                          ...next[idx],
                          description: e.target.value,
                        };
                        setMaintenanceServices(next);
                      }}
                      className="mt-3 w-full rounded-lg border border-[#eff3f0] bg-[#f7f9f7] px-3 py-1.5 text-xs text-[#43574b]"
                    />
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {/* ================================================================
              TAB 3: FULL-SITE CONTENT & SETTINGS CMS (EDIT EVERYTHING!)
             ================================================================ */}
          {activeTab === "settings" ? (
            <form onSubmit={handleSaveSettings} className="max-w-4xl space-y-6">
              {/* 1. Dealership Contact & Links */}
              <div className="rounded-3xl border border-[#e1e8e3] bg-white p-6 shadow-xs">
                <h2 className="font-serif text-2xl font-bold text-[#023016]">
                  1. Dealership Identity, Contact &amp; Location
                </h2>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold text-[#023016] uppercase">
                      Dealership Name
                    </label>
                    <input
                      type="text"
                      value={settings.dealershipName}
                      onChange={(e) =>
                        setSettings({ ...settings, dealershipName: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3.5 py-2.5 text-sm font-semibold text-[#023016]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#023016] uppercase">
                      Phone Number
                    </label>
                    <input
                      type="text"
                      value={settings.phone}
                      onChange={(e) =>
                        setSettings({ ...settings, phone: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3.5 py-2.5 text-sm font-semibold text-[#023016]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#023016] uppercase">
                      Concierge Email
                    </label>
                    <input
                      type="email"
                      value={settings.email}
                      onChange={(e) =>
                        setSettings({ ...settings, email: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3.5 py-2.5 text-sm text-[#023016]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#023016] uppercase">
                      Street Address
                    </label>
                    <input
                      type="text"
                      value={settings.addressLine1}
                      onChange={(e) =>
                        setSettings({ ...settings, addressLine1: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3.5 py-2.5 text-sm text-[#023016]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#023016] uppercase">
                      Instagram URL
                    </label>
                    <input
                      type="url"
                      value={settings.instagramUrl}
                      onChange={(e) =>
                        setSettings({ ...settings, instagramUrl: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3.5 py-2.5 text-sm text-[#023016]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#023016] uppercase">
                      Facebook URL
                    </label>
                    <input
                      type="url"
                      value={settings.facebookUrl}
                      onChange={(e) =>
                        setSettings({ ...settings, facebookUrl: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3.5 py-2.5 text-sm text-[#023016]"
                    />
                  </div>
                </div>
              </div>

              {/* 2. Homepage Hero & Cinema Intro Video */}
              <div className="rounded-3xl border border-[#e1e8e3] bg-white p-6 shadow-xs">
                <h2 className="font-serif text-2xl font-bold text-[#023016]">
                  2. Homepage Hero, Ford F-Series Copy &amp; Custom Intro Video
                </h2>
                <div className="mt-4 space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-[#023016] uppercase">
                      Hero Eyebrow Badge
                    </label>
                    <input
                      type="text"
                      value={settings.heroEyebrow}
                      onChange={(e) =>
                        setSettings({ ...settings, heroEyebrow: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3.5 py-2.5 text-sm text-[#023016]"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-bold text-[#023016] uppercase">
                        Hero Headline (Main)
                      </label>
                      <input
                        type="text"
                        value={settings.heroHeadline}
                        onChange={(e) =>
                          setSettings({ ...settings, heroHeadline: e.target.value })
                        }
                        className="mt-1 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3.5 py-2.5 text-sm font-semibold text-[#023016]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#023016] uppercase">
                        Gold-Underlined Accent Phrase
                      </label>
                      <input
                        type="text"
                        value={settings.heroHeadlineAccent}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            heroHeadlineAccent: e.target.value,
                          })
                        }
                        className="mt-1 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3.5 py-2.5 text-sm font-semibold text-[#023016]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#023016] uppercase">
                      Hero Subheadline
                    </label>
                    <textarea
                      rows={2}
                      value={settings.heroSubheadline}
                      onChange={(e) =>
                        setSettings({ ...settings, heroSubheadline: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3.5 py-2.5 text-sm text-[#023016]"
                    />
                  </div>

                  {/* Custom MP4 Intro Video URL or Upload */}
                  <div className="rounded-2xl border border-[#b08831]/40 bg-[#fbf6e9]/55 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="text-xs font-bold text-[#023016] uppercase">
                        Optional Custom Intro Video (.MP4 URL from Kling AI / Higgsfield)
                      </label>
                      <button
                        type="button"
                        onClick={() => videoUploadRef.current?.click()}
                        disabled={uploadingVideo}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#023016] px-3 py-1.5 text-[11px] font-bold text-white"
                      >
                        <UploadCloud className="h-3.5 w-3.5 text-[#e2c069]" />
                        {uploadingVideo ? "Uploading..." : "Upload MP4"}
                      </button>
                      <input
                        ref={videoUploadRef}
                        type="file"
                        accept="video/mp4"
                        onChange={(e) => handleVideoUpload(e.target.files)}
                        className="hidden"
                      />
                    </div>
                    <input
                      type="text"
                      value={settings.introVideoUrl}
                      onChange={(e) =>
                        setSettings({ ...settings, introVideoUrl: e.target.value })
                      }
                      placeholder="Leave blank to use built-in 6-Chapter Ford F-Series & Fleet Cinema Film"
                      className="mt-2 w-full rounded-xl border border-[#e1e8e3] bg-white px-3.5 py-2.5 text-sm text-[#023016]"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-bold text-[#023016] uppercase">
                        Cinema Film Title
                      </label>
                      <input
                        type="text"
                        value={settings.cinemaTitle}
                        onChange={(e) =>
                          setSettings({ ...settings, cinemaTitle: e.target.value })
                        }
                        className="mt-1 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3.5 py-2.5 text-sm text-[#023016]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#023016] uppercase">
                        F-Series Section Headline
                      </label>
                      <input
                        type="text"
                        value={settings.fseriesHeadline}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            fseriesHeadline: e.target.value,
                          })
                        }
                        className="mt-1 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3.5 py-2.5 text-sm text-[#023016]"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* 3. 7-Day Showroom Hours */}
              <div className="rounded-3xl border border-[#e1e8e3] bg-white p-6 shadow-xs">
                <h2 className="font-serif text-2xl font-bold text-[#023016]">
                  3. Showroom Hours (Monday – Sunday)
                </h2>
                <div className="mt-4 space-y-2.5">
                  {settings.hours.map((h, idx) => (
                    <div
                      key={h.day}
                      className="grid grid-cols-12 items-center gap-2 rounded-xl border border-[#eff3f0] bg-[#f7f9f7] px-3.5 py-2"
                    >
                      <span className="col-span-3 text-xs font-bold text-[#023016]">
                        {h.day}
                      </span>
                      <input
                        type="text"
                        disabled={h.closed}
                        value={h.open}
                        onChange={(e) => {
                          const next = [...settings.hours];
                          next[idx] = { ...next[idx], open: e.target.value };
                          setSettings({ ...settings, hours: next });
                        }}
                        placeholder="10:00 AM"
                        className="col-span-3 rounded-lg border border-[#e1e8e3] bg-white px-2.5 py-1.5 text-xs text-[#023016] disabled:opacity-40"
                      />
                      <input
                        type="text"
                        disabled={h.closed}
                        value={h.close}
                        onChange={(e) => {
                          const next = [...settings.hours];
                          next[idx] = { ...next[idx], close: e.target.value };
                          setSettings({ ...settings, hours: next });
                        }}
                        placeholder="7:30 PM"
                        className="col-span-3 rounded-lg border border-[#e1e8e3] bg-white px-2.5 py-1.5 text-xs text-[#023016] disabled:opacity-40"
                      />
                      <label className="col-span-3 flex items-center justify-end gap-1.5 text-xs font-semibold text-[#43574b]">
                        <input
                          type="checkbox"
                          checked={h.closed}
                          onChange={(e) => {
                            const next = [...settings.hours];
                            next[idx] = { ...next[idx], closed: e.target.checked };
                            setSettings({ ...settings, hours: next });
                          }}
                          className="accent-[#023016]"
                        />
                        Closed
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              {/* 4. Ontario Calculator Defaults & About Story */}
              <div className="rounded-3xl border border-[#e1e8e3] bg-white p-6 shadow-xs">
                <h2 className="font-serif text-2xl font-bold text-[#023016]">
                  4. Financing Calculator Defaults &amp; About Story
                </h2>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-bold text-[#023016] uppercase">
                      Ontario HST (%)
                    </label>
                    <input
                      type="number"
                      step={0.5}
                      value={settings.ontarioHstRate}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          ontarioHstRate: Number(e.target.value),
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3.5 py-2.5 text-sm font-bold text-[#023016]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#023016] uppercase">
                      Default APR (%)
                    </label>
                    <input
                      type="number"
                      step={0.1}
                      value={settings.defaultApr}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          defaultApr: Number(e.target.value),
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3.5 py-2.5 text-sm font-bold text-[#023016]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#023016] uppercase">
                      Default Term (Months)
                    </label>
                    <input
                      type="number"
                      step={12}
                      value={settings.defaultTermMonths}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          defaultTermMonths: Number(e.target.value),
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3.5 py-2.5 text-sm font-bold text-[#023016]"
                    />
                  </div>
                </div>

                <div className="mt-4 space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-[#023016] uppercase">
                      About Section Headline
                    </label>
                    <input
                      type="text"
                      value={settings.aboutHeadline}
                      onChange={(e) =>
                        setSettings({ ...settings, aboutHeadline: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3.5 py-2.5 text-sm text-[#023016]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#023016] uppercase">
                      About Paragraph 1
                    </label>
                    <textarea
                      rows={2}
                      value={settings.aboutBody1}
                      onChange={(e) =>
                        setSettings({ ...settings, aboutBody1: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3.5 py-2.5 text-sm text-[#023016]"
                    />
                  </div>
                </div>
              </div>

              <div className="sticky bottom-4 flex justify-end">
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="pm-gold-shimmer inline-flex items-center gap-2 rounded-full px-8 py-4 text-sm font-extrabold text-white shadow-[0_14px_32px_rgba(176,136,49,0.42)] disabled:opacity-60"
                >
                  <Save className="h-4 w-4" />
                  {savingSettings ? "Saving Live..." : "Save & Publish All Site Settings"}
                </button>
              </div>
            </form>
          ) : null}

          {/* ================================================================
              TAB 4: CLIENT REVIEWS MANAGER
             ================================================================ */}
          {activeTab === "reviews" ? (
            <div className="max-w-4xl space-y-6">
              <form
                onSubmit={handleAddReview}
                className="rounded-3xl border border-[#e1e8e3] bg-white p-6 shadow-xs"
              >
                <h2 className="font-serif text-2xl font-bold text-[#023016]">
                  Add New Client Review
                </h2>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <input
                    type="text"
                    required
                    value={newRevAuthor}
                    onChange={(e) => setNewRevAuthor(e.target.value)}
                    placeholder="Client Name (e.g. Karim S.)"
                    className="rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3.5 py-2.5 text-sm text-[#023016]"
                  />
                  <input
                    type="text"
                    value={newRevCity}
                    onChange={(e) => setNewRevCity(e.target.value)}
                    placeholder="City (e.g. Mississauga, ON)"
                    className="rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3.5 py-2.5 text-sm text-[#023016]"
                  />
                  <input
                    type="text"
                    value={newRevVehicle}
                    onChange={(e) => setNewRevVehicle(e.target.value)}
                    placeholder="Vehicle Purchased"
                    className="rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3.5 py-2.5 text-sm text-[#023016]"
                  />
                </div>
                <textarea
                  rows={2}
                  required
                  value={newRevQuote}
                  onChange={(e) => setNewRevQuote(e.target.value)}
                  placeholder="Write verified 5-star review quote..."
                  className="mt-3 w-full rounded-xl border border-[#e1e8e3] bg-[#f7f9f7] px-3.5 py-2.5 text-sm text-[#023016]"
                />
                <div className="mt-3 flex justify-end">
                  <button
                    type="submit"
                    className="rounded-full bg-[#023016] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#064b24]"
                  >
                    + Publish Review
                  </button>
                </div>
              </form>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#e1e8e3] bg-white p-5"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#b08831]">
                          {"★".repeat(rev.rating)}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDeleteReview(rev.id)}
                          aria-label="Delete review"
                          className="text-[#6b7d72] hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="mt-2.5 text-sm text-[#43574b]">
                        &ldquo;{rev.quote}&rdquo;
                      </p>
                    </div>
                    <p className="mt-4 border-t border-[#eff3f0] pt-3 text-xs font-bold text-[#023016]">
                      {rev.authorName} • {rev.city} ({rev.vehiclePurchased})
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {/* ================================================================
              TAB 5: CONCIERGE CRM LEADS INBOX
             ================================================================ */}
          {activeTab === "leads" ? (
            <div className="space-y-5">
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    ["all", "All Leads"],
                    ["vehicle_inquiry", "Make It Yours"],
                    ["financing_application", "Financing"],
                    ["sell_car", "Sell / Trade-In"],
                    ["test_drive", "Test Drives"],
                    ["service_booking", "Maintenance"],
                    ["contact", "Contact"],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setLeadFilter(key)}
                    className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                      leadFilter === key
                        ? "bg-[#023016] text-white"
                        : "border border-[#e1e8e3] bg-white text-[#43574b] hover:border-[#b08831]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="space-y-3">
                {visibleLeads.length === 0 ? (
                  <div className="rounded-3xl border border-[#e1e8e3] bg-white p-10 text-center text-sm text-[#6b7d72]">
                    No leads in this category yet.
                  </div>
                ) : (
                  visibleLeads.map((lead) => (
                    <div
                      key={lead.id}
                      className="rounded-2xl border border-[#e1e8e3] bg-white p-5 shadow-xs"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-[#e9f1ec] px-2.5 py-0.5 text-[10.5px] font-bold text-[#023016] uppercase">
                              {lead.category.replace("_", " ")}
                            </span>
                            <h3 className="text-base font-bold text-[#023016]">
                              {lead.name}
                            </h3>
                            <span className="text-xs text-[#6b7d72]">
                              • {new Date(lead.createdAt).toLocaleString("en-CA")}
                            </span>
                          </div>
                          <p className="mt-1 text-sm font-semibold text-[#43574b]">
                            {lead.summary}
                          </p>
                          <p className="mt-1 text-xs text-[#6b7d72]">
                            {lead.phone} • {lead.email}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <select
                            aria-label={`Lead status for ${lead.name}`}
                            value={lead.status}
                            onChange={(e) =>
                              handleUpdateLeadStatus(
                                lead,
                                e.target.value as LeadStatus
                              )
                            }
                            className="rounded-full border border-[#b08831]/45 bg-[#fbf6e9] px-3 py-1.5 text-xs font-bold text-[#023016] capitalize"
                          >
                            <option value="new">New</option>
                            <option value="contacted">Contacted</option>
                            <option value="approved">Approved</option>
                            <option value="closed">Closed</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => handleDeleteLead(lead)}
                            aria-label="Delete lead"
                            className="rounded-full border border-[#e1e8e3] p-2 text-[#6b7d72] hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Add / Edit Vehicle Slide-Over Modal */}
      {editingVehicle !== undefined ? (
        <VehicleEditorModal
          vehicle={editingVehicle}
          onClose={() => setEditingVehicle(undefined)}
          onSaved={(savedVehicle, isNew) => {
            if (isNew) {
              setVehicles((prev) => [savedVehicle, ...prev]);
              showNotice(
                `Added ${savedVehicle.year} ${savedVehicle.make} ${savedVehicle.model} live to showroom!`
              );
            } else {
              setVehicles((prev) =>
                prev.map((v) => (v.id === savedVehicle.id ? savedVehicle : v))
              );
              showNotice(
                `Saved changes to ${savedVehicle.year} ${savedVehicle.make} ${savedVehicle.model}!`
              );
            }
          }}
        />
      ) : null}
    </div>
  );
}
