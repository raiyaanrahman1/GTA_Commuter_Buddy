import { useEffect, useEffectEvent, useRef } from 'react';
import { useIdle } from '@mantine/hooks';
import { getCurrentDttm } from '../utils/routeUtils';

const LeaveNowRefreshInterval = 5 * 1000 * 60; // 5 minutes

export const useDepartureRefresh = (
  depTimeOption: string,
  handleDepartureChange: (
    newDttm: string,
    delay: number,
    message?: string | null,
    shouldSyncUrl?: boolean
  ) => void
) => {
  const isIdle = useIdle(LeaveNowRefreshInterval, { initialState: false });
  const wasIdleRef = useRef(false);

  const onRefreshDeparture = useEffectEvent((newDttm: string) => {
    handleDepartureChange(newDttm, 0, 'Getting you the latest results...', false);
  });

  useEffect(() => {
    if (depTimeOption !== 'Leave Now') {
      wasIdleRef.current = false;
      return;
    }

    if (isIdle) {
      wasIdleRef.current = true;
      return;
    }

    if (wasIdleRef.current) {
      wasIdleRef.current = false;
      onRefreshDeparture(getCurrentDttm());
    }

    const intervalId = setInterval(() => {
      const refreshedDttm = getCurrentDttm();
      onRefreshDeparture(refreshedDttm);
    }, LeaveNowRefreshInterval);

    // Cleanup clears the timer on unmount, when options change, or when the user goes idle
    return () => {
      clearInterval(intervalId);
    };
  }, [depTimeOption, isIdle]);
};