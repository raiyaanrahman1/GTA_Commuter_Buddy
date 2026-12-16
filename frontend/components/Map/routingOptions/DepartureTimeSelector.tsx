'use client';

import { useCallback } from 'react';
import { Select } from '@mantine/core';
import { DateTimePicker } from '@mantine/dates';
import dayjs from 'dayjs';
import type { handleDepartureChangeType } from '../hooks/useRouteOptionHandlers';
import { useDepartureDraft } from '../hooks/useDepartureDraft';

interface DepartureTimeSelectorProps {
  depTimeOption: string;
  departureDttm: string | null;
  setDepTimeOption: (value: string) => void;
  handleDepartureChange: handleDepartureChangeType;
}

export const DepartureTimeSelector = ({
  depTimeOption,
  departureDttm,
  setDepTimeOption,
  handleDepartureChange
}: DepartureTimeSelectorProps) => {
  const {
    pickerValue,
    clearDraft,
    handleDraftChange,
    commitDraft
  } = useDepartureDraft({
    departureDttm,
    handleDepartureChange
  });

  const handleOptionChange = useCallback(
    (newValue: string | null) => {
      if (newValue !== null) {
        clearDraft();
        setDepTimeOption(newValue);
      }
    },
    [clearDraft, setDepTimeOption]
  );

  return (
    <div className="flex flex-col gap-2 mt-1">
      <label className="text-xs font-semibold text-ink-muted">Departure Time</label>
      <Select
        data={['Leave Now', 'Depart At']}
        value={depTimeOption}
        onChange={handleOptionChange}
      />
      {
        depTimeOption === 'Depart At' && (
          <DateTimePicker
            value={pickerValue}
            valueFormat="MMMM DD, YYYY hh:mm A"
            onChange={handleDraftChange}
            onDropdownClose={commitDraft}
            timePickerProps={{
              format: '12h',
              minutesStep: 5,
              withDropdown: true,
              popoverProps: {
                withinPortal: false
              }
            }}
            presets={[
              { value: dayjs().format('YYYY-MM-DD HH:mm:ss'), label: 'Today' },
              { value: dayjs().add(1, 'day').format('YYYY-MM-DD HH:mm:ss'), label: 'Tomorrow' },
              { value: dayjs().add(7, 'day').format('YYYY-MM-DD HH:mm:ss'), label: 'Next Week' },
              { value: dayjs().add(1, 'month').format('YYYY-MM-DD HH:mm:ss'), label: 'Next month' },
            ]}
          />
        )
      }
    </div>
  );
};