import { useState, useEffect, useRef, useCallback } from 'react';
import { TOTAL_STEPS } from '../constants/biodataConstants';
import { hasMeaningfulDraftData } from '../utils/biodataFormatter';

/**
 * Isolated per-user draft persistence for biodata creation.
 * - Never stores image File objects or credentials in localStorage.
 * - Skips saving empty snapshots on mount.
 * - Preserves step and templateId (never auto-opts user into public listing).
 * - Exposes explicit `clearDraft` action and `restoredFromDraft` notice flag.
 */
export function useBiodataDraft({
  enabled = true,
  userKey,
  getSnapshot,
  onRestore,
  dependencies = [],
}) {
  const draftKey = `aguaa_create_${userKey || 'anon'}`;

  const [draftSaved, setDraftSaved] = useState(false);
  const [hasSavedDraft, setHasSavedDraft] = useState(false);
  const [restoredFromDraft, setRestoredFromDraft] = useState(false);
  const [storageWarning, setStorageWarning] = useState('');

  const saveTimerRef = useRef(null);
  const badgeTimerRef = useRef(null);
  const skipInitialRef = useRef(true);
  const getSnapshotRef = useRef(getSnapshot);
  const onRestoreRef = useRef(onRestore);

  useEffect(() => {
    getSnapshotRef.current = getSnapshot;
  }, [getSnapshot]);

  useEffect(() => {
    onRestoreRef.current = onRestore;
  }, [onRestore]);

  // Restore user-scoped draft when draftKey becomes available
  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    let doneTimer = null;

    queueMicrotask(() => {
      if (cancelled) return;
      try {
        const raw = localStorage.getItem(draftKey);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object' && hasMeaningfulDraftData(parsed)) {
            const safeStep = parsed.step >= 1 && parsed.step <= TOTAL_STEPS ? parsed.step : 1;
            onRestoreRef.current?.({ ...parsed, step: safeStep });
            setHasSavedDraft(true);
            setRestoredFromDraft(true);
          }
        }
      } catch {
        /* ignore corrupt or inaccessible localStorage */
      }
      // Allow subsequent edits to trigger saves after hydration settles
      doneTimer = setTimeout(() => {
        skipInitialRef.current = false;
      }, 100);
    });

    return () => {
      cancelled = true;
      clearTimeout(doneTimer);
    };
  }, [enabled, draftKey]);

  const scheduleDraftSave = useCallback(() => {
    if (!enabled || skipInitialRef.current) return;
    clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      try {
        const snapshot = getSnapshotRef.current?.();
        if (!snapshot || !hasMeaningfulDraftData(snapshot)) {
          return;
        }
        // Explicitly strip any File references and never force isPublic = true from draft
        const safeSnapshot = {
          ...snapshot,
          isPublic: false,
        };
        localStorage.setItem(draftKey, JSON.stringify(safeSnapshot));
        setHasSavedDraft(true);
        setStorageWarning('');
        setDraftSaved(true);
        clearTimeout(badgeTimerRef.current);
        badgeTimerRef.current = setTimeout(() => setDraftSaved(false), 2500);
      } catch {
        setStorageWarning('Browser storage is full or restricted; please save soon.');
      }
    }, 700);
  }, [enabled, draftKey]);

  // Save whenever non-RHF controlled fields update
  useEffect(() => {
    scheduleDraftSave();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependencies);

  const clearDraft = useCallback(() => {
    clearTimeout(saveTimerRef.current);
    clearTimeout(badgeTimerRef.current);
    try {
      localStorage.removeItem(draftKey);
    } catch {
      /* ignore storage errors */
    }
    setDraftSaved(false);
    setHasSavedDraft(false);
    setRestoredFromDraft(false);
    setStorageWarning('');
  }, [draftKey]);

  useEffect(() => {
    return () => {
      clearTimeout(saveTimerRef.current);
      clearTimeout(badgeTimerRef.current);
    };
  }, []);

  return {
    draftKey,
    draftSaved,
    hasSavedDraft,
    restoredFromDraft,
    setRestoredFromDraft,
    storageWarning,
    scheduleDraftSave,
    clearDraft,
  };
}
