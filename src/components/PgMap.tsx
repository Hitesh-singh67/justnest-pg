"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Compass, ExternalLink, MapPin, ShieldCheck } from "lucide-react";
import type { PgListingDTO } from "@/lib/types";

declare global {
  interface Window {
    google?: any;
    L?: any;
  }
}

export function PgMap({
  pgs,
  activePgId,
  onSelectPg,
  heightClass = "h-[520px]",
}: {
  pgs: PgListingDTO[];
  activePgId?: string | null;
  onSelectPg?: (id: string) => void;
  heightClass?: string;
}) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim();
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const leafletMapRef = useRef<any>(null);
  const [mapsLoaded, setMapsLoaded] = useState(false);
  const [leafletLoaded, setLeafletLoaded] = useState(false);
  const [selectedPg, setSelectedPg] = useState<PgListingDTO | null>(null);

  const focusedPg = useMemo(
    () => pgs.find((p) => p.id === activePgId) || selectedPg || pgs[0] || null,
    [pgs, activePgId, selectedPg]
  );

  // Load Google Maps JS API if configured
  useEffect(() => {
    if (!apiKey || typeof window === "undefined") return;
    if (window.google?.maps) {
      setMapsLoaded(true);
      return;
    }
    const existing = document.getElementById("google-maps-js");
    if (existing) {
      existing.addEventListener("load", () => setMapsLoaded(true));
      return;
    }
    const script = document.createElement("script");
    script.id = "google-maps-js";
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}`;
    script.async = true;
    script.onload = () => setMapsLoaded(true);
    document.head.appendChild(script);
  }, [apiKey]);

  // Render Google Map when Google Maps API key is present
  useEffect(() => {
    if (!apiKey || !mapsLoaded || !mapContainerRef.current || !window.google?.maps) return;
    const center = focusedPg
      ? { lat: focusedPg.latitude, lng: focusedPg.longitude }
      : { lat: 28.6139, lng: 77.209 };

    const map = new window.google.maps.Map(mapContainerRef.current, {
      center,
      zoom: pgs.length === 1 ? 15 : 12,
      mapTypeControl: false,
      streetViewControl: false,
    });

    const bounds = new window.google.maps.LatLngBounds();
    pgs.forEach((pg) => {
      const pos = { lat: pg.latitude, lng: pg.longitude };
      bounds.extend(pos);
      const marker = new window.google.maps.Marker({
        position: pos,
        map,
        title: `${pg.title} — ₹${pg.startingRent}/mo`,
        label: {
          text: `₹${Math.round(pg.startingRent / 1000)}k`,
          color: "#ffffff",
          fontSize: "11px",
          fontWeight: "bold",
        },
      });
      marker.addListener("click", () => {
        setSelectedPg(pg);
        onSelectPg?.(pg.id);
      });
    });

    if (pgs.length > 1) {
      map.fitBounds(bounds);
    }
  }, [apiKey, mapsLoaded, pgs, focusedPg, onSelectPg]);

  // Load real interactive street tiles via Leaflet + OpenStreetMap when Google Maps key is omitted
  useEffect(() => {
    if (apiKey || typeof window === "undefined") return;
    if (window.L) {
      setLeafletLoaded(true);
      return;
    }
    if (!document.getElementById("leaflet-css")) {
      const link = document.createElement("link");
      link.id = "leaflet-css";
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    }
    const existing = document.getElementById("leaflet-js");
    if (existing) {
      existing.addEventListener("load", () => setLeafletLoaded(true));
      return;
    }
    const script = document.createElement("script");
    script.id = "leaflet-js";
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.async = true;
    script.onload = () => setLeafletLoaded(true);
    document.head.appendChild(script);
  }, [apiKey]);

  useEffect(() => {
    if (apiKey || !leafletLoaded || !mapContainerRef.current || !window.L) return;

    if (leafletMapRef.current) {
      leafletMapRef.current.remove();
      leafletMapRef.current = null;
    }

    const L = window.L;
    const centerLat = focusedPg?.latitude ?? 20.5937;
    const centerLng = focusedPg?.longitude ?? 78.9629;
    const map = L.map(mapContainerRef.current, { zoomControl: true }).setView(
      [centerLat, centerLng],
      pgs.length === 1 ? 15 : 5
    );
    leafletMapRef.current = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);

    const bounds: Array<[number, number]> = [];
    pgs.forEach((pg) => {
      const active = pg.id === activePgId || pg.id === selectedPg?.id;
      const icon = L.divIcon({
        className: "justnest-pg-marker",
        html: `<div style="background:${active ? "#f3c89b" : "#261b15"};color:${active ? "#201814" : "#fffdf9"};font-weight:800;font-size:11px;padding:5px 10px;border-radius:9999px;white-space:nowrap;box-shadow:0 4px 12px rgba(32,24,20,0.35);border:2px solid #fffdf9;">₹${pg.startingRent.toLocaleString("en-IN")}</div>`,
        iconSize: [74, 28],
        iconAnchor: [37, 14],
      });
      const marker = L.marker([pg.latitude, pg.longitude], { icon }).addTo(map);
      marker.on("click", () => {
        setSelectedPg(pg);
        onSelectPg?.(pg.id);
      });
      bounds.push([pg.latitude, pg.longitude]);
    });

    if (bounds.length > 1) {
      map.fitBounds(bounds, { padding: [36, 36] });
    }

    return () => {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
      }
    };
  }, [apiKey, leafletLoaded, pgs, activePgId, selectedPg, onSelectPg]);

  return (
    <div className={`relative isolate overflow-hidden rounded-3xl border border-[#e6dac9] bg-[#efe6d8] shadow-lg ${heightClass}`}>
      <div className="flex items-center justify-between border-b border-[#3a281d] bg-gradient-to-r from-[#1e1510] to-[#3a281d] px-4 py-2.5 text-white">
        <span className="flex items-center gap-1.5 text-xs font-bold">
          <MapPin className="h-3.5 w-3.5 text-[#f3c89b]" /> Interactive Location Map
        </span>
        <span className="text-[11px] text-[#d6c3ac]">{pgs.length} pins</span>
      </div>
      <div ref={mapContainerRef} className="h-[calc(100%-40px)] w-full z-0" />

      {/* Loading overlay while map tiles initialize */}
      {!apiKey && !leafletLoaded && (
        <div className="absolute inset-0 top-10 flex flex-col items-center justify-center bg-stone-100 text-xs font-semibold text-slate-500">
          <Compass className="mb-2 h-6 w-6 animate-spin text-brand-500" />
          Loading India street map...
        </div>
      )}

      {/* Selected Property Floating Preview Card */}
      {focusedPg && (
        <div className="absolute bottom-3 left-3 right-3 z-[400] rounded-2xl border border-[#e6dac9] bg-[#fffdf9]/95 p-3 shadow-2xl backdrop-blur-md">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5">
              {focusedPg.photos[0] && (
                <img
                  src={focusedPg.photos[0]}
                  alt={focusedPg.title}
                  className="h-11 w-14 shrink-0 rounded-xl object-cover"
                />
              )}
              <div className="min-w-0">
                <div className="flex items-center gap-1">
                  {focusedPg.isFieldVerified && (
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
                  )}
                  <p className="truncate text-xs font-extrabold text-[#201814]">{focusedPg.title}</p>
                </div>
                <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] text-[#786557]">
                  <MapPin className="h-3 w-3 shrink-0 text-[#b4692e]" />
                  {focusedPg.locality}, {focusedPg.city} •{" "}
                  <strong className="text-[#201814]">
                    ₹{focusedPg.startingRent.toLocaleString("en-IN")}/mo
                  </strong>
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${focusedPg.latitude},${focusedPg.longitude}`}
                target="_blank"
                rel="noreferrer"
                className="rounded-xl border border-[#e6dac9] p-2 text-[#5c4b40] hover:bg-[#fbf5ee]"
                title="Open directions in Google Maps"
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <Link
                href={`/pg/${focusedPg.slug}`}
                className="rounded-xl bg-[#261b15] px-3 py-2 text-xs font-bold text-white hover:bg-[#b4692e]"
              >
                View Home
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
