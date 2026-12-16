import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { handleDepartureChangeType } from './useRouteOptionHandlers';
import { parseDepartureDate, shouldCommitDepartureDraft } from '../utils/routeUtils';

interface DepartureDraft {
  sourceDttm: string | null;
  value: Date | null;
}

interface UseDepartureDraftParams {
  departureDttm: string | null;
  handleDepartureChange: handleDepartureChangeType;
}

export const useDepartureDraft = ({
  departureDttm,
  handleDepartureChange
}: UseDepartureDraftParams) => {
  const committedDate = useMemo(
    () => parseDepartureDate(departureDttm),
    [departureDttm]
  );
  const [prevDepartureDttm, setPrevDepartureDttm] = useState<string | null>(departureDttm);
  const [draft, setDraft] = useState<DepartureDraft | null>(null);
  const draftRef = useRef<DepartureDraft | null>(null);

  if (prevDepartureDttm !== departureDttm) {
    setPrevDepartureDttm(departureDttm);
    setDraft(null);
  }

  useEffect(() => {
    if (draftRef.current && draftRef.current.sourceDttm !== departureDttm) {
      draftRef.current = null;
    }
  }, [departureDttm]);

  const activeDraft = draft !== null && draft.sourceDttm === departureDttm ? draft : null;
  const pickerValue: Date | null = activeDraft ? activeDraft.value : committedDate;

  const clearDraft = useCallback(() => {
    draftRef.current = null;
    setDraft(null);
  }, []);

  const handleDraftChange = useCallback(
    (newDate: string | null) => {
      const nextDraft: DepartureDraft = {
        sourceDttm: departureDttm,
        value: parseDepartureDate(newDate)
      };
      draftRef.current = nextDraft;
      setDraft(nextDraft);
    },
    [departureDttm]
  );

  const commitDraft = useCallback(() => {
    const currentDraft = draftRef.current;
    clearDraft();

    if (!currentDraft || currentDraft.sourceDttm !== departureDttm) {
      return;
    }

    if (
      currentDraft.value !== null &&
      shouldCommitDepartureDraft(currentDraft.value, committedDate)
    ) {
      handleDepartureChange(currentDraft.value.toISOString(), 0);
    }
  }, [clearDraft, departureDttm, committedDate, handleDepartureChange]);

  return {
    pickerValue,
    clearDraft,
    handleDraftChange,
    commitDraft
  };
};
