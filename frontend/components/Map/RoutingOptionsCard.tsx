'use client';

import { useState } from 'react';
import { IconAdjustmentsHorizontal, IconChevronDown, IconChevronUp } from '@tabler/icons-react';
import type { RouteState, RouteActions } from './types';
import type mapboxgl from 'mapbox-gl';

import { RouteSearchFields } from './routingOptions/RouteSearchFields';
import { DepartureTimeSelector } from './routingOptions/DepartureTimeSelector';
import { BudgetControls } from './routingOptions/BudgetControls';
import { RouteSelectorList } from './routingOptions/RouteSelectorList';

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || '';

interface RoutingOptionsProps {
  mapInstance: mapboxgl.Map | undefined;
  routeState: RouteState;
  routeActions: RouteActions;
}

const RoutingOptionsCard = ({
  mapInstance,
  routeState,
  routeActions
}: RoutingOptionsProps) => {
  const [isMobileExpanded, setIsMobileExpanded] = useState(false);

  const {
    originInputProximity,
    destinationInputProximity,
    originLabel,
    destinationLabel,
    searchResetKey,
    departureDttm,
    depTimeOption,
    budget,
    maxTollCost,
    routeMetadata,
    routeData,
    selectedRouteIndex,
    fetchError
  } = routeState;

  const {
    handleOriginResult,
    handleDestinationResult,
    handleDepartureChange,
    setDepTimeOption,
    handleBudgetChange,
    handleClearAll,
    clearFetchQueue,
    setSelectedRouteIndex
  } = routeActions;

  return (
    <div
      className={`absolute top-3 left-3 z-20 flex flex-col gap-2 bg-surface/90 backdrop-blur-md border border-edge rounded-xl shadow-lg text-ink transition-all sm:top-5 sm:left-5 sm:right-auto sm:w-[350px] sm:p-3 sm:max-h-[calc(100dvh-var(--navbar-height)-2.5rem)] sm:overflow-y-auto ${
        isMobileExpanded
          ? 'right-3 p-3 max-h-[calc(100dvh-var(--navbar-height)-1.5rem)] overflow-y-auto'
          : 'w-fit max-w-[calc(100%-1.5rem)] p-1.5'
      }`}
    >
      {/* Mobile collapsible header */}
      <div className="flex sm:hidden w-full items-center justify-between gap-1">
        <button
          type="button"
          onClick={() => setIsMobileExpanded((prev) => !prev)}
          aria-expanded={isMobileExpanded}
          aria-controls="routing-options-panel"
          className="flex flex-1 items-center justify-between gap-2.5 rounded-lg px-2 py-1 text-left text-sm font-bold text-ink transition-colors hover:bg-surface-elevated cursor-pointer"
        >
          <span className="inline-flex items-center gap-2">
            <IconAdjustmentsHorizontal size={16} stroke={2} className="text-brand-text shrink-0" aria-hidden="true" />
            <span>Get Directions</span>
            {!isMobileExpanded && (
              <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand-text">
                ${budget} max
              </span>
            )}
          </span>
          {isMobileExpanded ? (
            <IconChevronUp size={16} stroke={2} className="text-ink-muted shrink-0" aria-hidden="true" />
          ) : (
            <IconChevronDown size={16} stroke={2} className="text-ink-muted shrink-0" aria-hidden="true" />
          )}
        </button>
        {isMobileExpanded && (
          <button
            type="button"
            onClick={handleClearAll}
            className="shrink-0 rounded-md px-2 py-1 text-xs font-medium text-ink-muted hover:text-ink hover:bg-surface-elevated transition-colors cursor-pointer"
          >
            Clear
          </button>
        )}
      </div>

      {/* Desktop static header */}
      <div className="hidden sm:flex items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-ink">Get Directions</h2>
        <button
          type="button"
          onClick={handleClearAll}
          className="rounded-md px-2 py-0.5 text-xs font-medium text-ink-muted hover:text-ink hover:bg-surface-elevated transition-colors cursor-pointer"
        >
          Clear
        </button>
      </div>

      {/* Collapsible controls body (always visible on desktop) */}
      <div
        id="routing-options-panel"
        className={`${isMobileExpanded ? 'flex' : 'hidden sm:flex'} flex-col gap-2`}
      >
        {/* Search Input Fields */}
        <RouteSearchFields
          accessToken={MAPBOX_TOKEN}
          mapInstance={mapInstance}
          originProximity={originInputProximity}
          destinationProximity={destinationInputProximity}
          originLabel={originLabel}
          destinationLabel={destinationLabel}
          searchResetKey={searchResetKey}
          onOriginResult={handleOriginResult}
          onDestinationResult={handleDestinationResult}
        />

        {/* Departure Time Config */}
        <DepartureTimeSelector
          depTimeOption={depTimeOption}
          departureDttm={departureDttm}
          setDepTimeOption={setDepTimeOption}
          handleDepartureChange={handleDepartureChange}
        />

        {/* Budget Sliders & Controls */}
        <BudgetControls
          budget={budget}
          maxTollCost={maxTollCost}
          routeMetadata={routeMetadata}
          fetchError={fetchError}
          clearFetchQueue={clearFetchQueue}
          handleBudgetChange={handleBudgetChange}
        />

        {/* Available Alternatives List */}
        <RouteSelectorList
          routeData={routeData}
          selectedRouteIndex={selectedRouteIndex}
          setSelectedRouteIndex={setSelectedRouteIndex}
        />
      </div>
    </div>
  );
};

export default RoutingOptionsCard;
