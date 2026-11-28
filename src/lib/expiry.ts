'use client';

import { useState, useEffect } from 'react';
import { EVENT_CONFIG } from '@/config/eventConfig';
import { getSupabase } from '@/lib/supabase';

export type ExpiryStage = 'active' | 'readonly' | 'expired';

export interface ExpiryConfig {
  enabled?: boolean;
  eventDateISO?: string;
  uploadOpenDays?: number;
  viewOpenDays?: number;
  uploadClosesAtISO?: string;
  expiresAtISO?: string;
}

export interface EventExpiryStatus {
  enabled: boolean;
  stage: ExpiryStage;
  isUploadAllowed: boolean;
  isViewAllowed: boolean;
  uploadClosesAt: Date | null;
  viewClosesAt: Date | null;
  daysUntilUploadClose: number | null;
  daysUntilFullExpiry: number | null;
}

interface ServerExpiryOverride {
  clockOffsetMs: number;
  uploadClosesAt: Date | null;
  expiresAt: Date | null;
}

let cachedServerOverride: ServerExpiryOverride | null = null;
let inflightServerCheck: Promise<ServerExpiryOverride | null> | null = null;

/**
 * Parses YYYY-MM-DD as end-of-day Malaysia Standard Time (+08:00)
 * so `uploadOpenDays: 30` gives a full 30 days after the event day ends.
 */
function parseEventEndOfDay(dateStr?: string): Date | null {
  if (!dateStr || !dateStr.trim()) return null;
  const trimmed = dateStr.trim();

  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const parsed = new Date(`${trimmed}T23:59:59+08:00`);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function addDays(base: Date, days: number): Date {
  return new Date(base.getTime() + days * 24 * 60 * 60 * 1000);
}

function diffDaysCeil(target: Date, nowMs: number): number {
  const diffMs = target.getTime() - nowMs;
  if (diffMs <= 0) return 0;
  return Math.ceil(diffMs / (24 * 60 * 60 * 1000));
}

/**
 * Synchronously computes current two-stage expiry state using config + any cached server time/overrides.
 */
export function getEventExpiryStatus(
  override?: ServerExpiryOverride | null
): EventExpiryStatus {
  const rawConfig = (
    EVENT_CONFIG as typeof EVENT_CONFIG & { expiry?: ExpiryConfig }
  ).expiry;

  const activeOverride = override ?? cachedServerOverride;
  const nowMs = Date.now() + (activeOverride?.clockOffsetMs ?? 0);

  const hasServerDates = Boolean(
    activeOverride?.uploadClosesAt || activeOverride?.expiresAt
  );

  if (!rawConfig?.enabled && !hasServerDates) {
    return {
      enabled: false,
      stage: 'active',
      isUploadAllowed: true,
      isViewAllowed: true,
      uploadClosesAt: null,
      viewClosesAt: null,
      daysUntilUploadClose: null,
      daysUntilFullExpiry: null,
    };
  }

  const baseEventDate = parseEventEndOfDay(rawConfig?.eventDateISO);
  const uploadOpenDays = rawConfig?.uploadOpenDays ?? 30;
  const viewOpenDays = rawConfig?.viewOpenDays ?? 60;

  const configUploadClose = rawConfig?.uploadClosesAtISO
    ? parseEventEndOfDay(rawConfig.uploadClosesAtISO)
    : baseEventDate
    ? addDays(baseEventDate, uploadOpenDays)
    : null;

  const configViewClose = rawConfig?.expiresAtISO
    ? parseEventEndOfDay(rawConfig.expiresAtISO)
    : baseEventDate
    ? addDays(baseEventDate, viewOpenDays)
    : null;

  const uploadClosesAt = activeOverride?.uploadClosesAt ?? configUploadClose;
  const viewClosesAt = activeOverride?.expiresAt ?? configViewClose;

  if (!uploadClosesAt && !viewClosesAt) {
    return {
      enabled: false,
      stage: 'active',
      isUploadAllowed: true,
      isViewAllowed: true,
      uploadClosesAt: null,
      viewClosesAt: null,
      daysUntilUploadClose: null,
      daysUntilFullExpiry: null,
    };
  }

  const isExpired = viewClosesAt ? nowMs > viewClosesAt.getTime() : false;
  const isReadOnly =
    !isExpired && (uploadClosesAt ? nowMs > uploadClosesAt.getTime() : false);

  const stage: ExpiryStage = isExpired
    ? 'expired'
    : isReadOnly
    ? 'readonly'
    : 'active';

  return {
    enabled: true,
    stage,
    isUploadAllowed: stage === 'active',
    isViewAllowed: stage !== 'expired',
    uploadClosesAt,
    viewClosesAt,
    daysUntilUploadClose: uploadClosesAt
      ? diffDaysCeil(uploadClosesAt, nowMs)
      : null,
    daysUntilFullExpiry: viewClosesAt ? diffDaysCeil(viewClosesAt, nowMs) : null,
  };
}

/**
 * Queries Supabase RPC `get_event_expiry_status` once per session to:
 * 1. Prevent device clock tampering (uses Postgres `now()`).
 * 2. Pick up any instant remote date extensions/expirations set in `public.event_admins`.
 */
export async function syncServerExpiryOverride(): Promise<ServerExpiryOverride | null> {
  if (cachedServerOverride) return cachedServerOverride;
  if (inflightServerCheck) return inflightServerCheck;

  const supabase = getSupabase();
  if (!supabase) return null;

  const eventId =
    process.env.NEXT_PUBLIC_EVENT_ID || EVENT_CONFIG.supabase?.eventId || 'default';

  inflightServerCheck = (async () => {
    try {
      const clientBefore = Date.now();
      const { data, error } = await supabase.rpc('get_event_expiry_status', {
        p_event_id: eventId,
      });

      if (error || !data) {
        return null;
      }

      const row = Array.isArray(data) ? data[0] : data;
      if (!row) return null;

      const clientAfter = Date.now();
      const midpoint = Math.round((clientBefore + clientAfter) / 2);
      const serverNowMs = row.server_now
        ? new Date(row.server_now).getTime()
        : midpoint;

      const clockOffsetMs = Number.isNaN(serverNowMs)
        ? 0
        : serverNowMs - midpoint;

      const uploadClosesAt = row.upload_closes_at
        ? new Date(row.upload_closes_at)
        : null;
      const expiresAt = row.expires_at ? new Date(row.expires_at) : null;

      cachedServerOverride = {
        clockOffsetMs,
        uploadClosesAt:
          uploadClosesAt && !Number.isNaN(uploadClosesAt.getTime())
            ? uploadClosesAt
            : null,
        expiresAt:
          expiresAt && !Number.isNaN(expiresAt.getTime()) ? expiresAt : null,
      };
      return cachedServerOverride;
    } catch {
      return null;
    } finally {
      inflightServerCheck = null;
    }
  })();

  return inflightServerCheck;
}

export function formatExpiryDate(date: Date | null, locale: 'en' | 'ms' = 'en'): string {
  if (!date) return '';
  try {
    return date.toLocaleDateString(locale === 'ms' ? 'ms-MY' : 'en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

/**
 * React hook returning live two-stage expiry state.
 */
export function useEventExpiry(): EventExpiryStatus {
  const [status, setStatus] = useState<EventExpiryStatus>(() =>
    getEventExpiryStatus()
  );

  useEffect(() => {
    let mounted = true;
    setStatus(getEventExpiryStatus());

    syncServerExpiryOverride().then((override) => {
      if (mounted && override) {
        setStatus(getEventExpiryStatus(override));
      }
    });

    const interval = setInterval(() => {
      if (mounted) {
        setStatus(getEventExpiryStatus());
      }
    }, 60_000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  return status;
}
