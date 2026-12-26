'use client';

import type { RouteState, RouteActions } from './types';
import type mapboxgl from 'mapbox-gl';

import { RoutingOptionsHeader } from './routingOptions/RoutingOptionsHeader';
import { RouteSearchFields } from './routingOptions/RouteSearchFields';
import { DepartureTimeSelector } from './routingOptions/DepartureTimeSelector';
import { BudgetControls } from './routingOptions/BudgetControls';
import { RouteSelectorList } from './routingOptions/RouteSelectorList';

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || '';

interface RoutingOptionsProps {
  mapInstance: mapboxgl.Map | undefined;
  routeState: RouteState;
  routeActions: RouteActions;
  demoMode?: boolean;
}

const RoutingOptionsCard = ({
  mapInstance,
  routeState,
  routeActions,
  demoMode = false
}: RoutingOptionsProps) => {
  const {
    originLabel,
    destinationLabel,
    originInputProximity,
    destinationInputProximity,
    departureDttm,
    depTimeOption,
    budget,
    maxTollCost,
    exactMaxTollCost,
    routeMetadata,
    routeData,
    selectedRouteIndex,
    isMobileExpanded,
    clearCount,
    fetchError
  } = routeState;

  const {
    setOriginLabel,
    setDestinationLabel,
    handleOriginResult,
    handleDestinationResult,
    handleDepartureChange,
    setDepTimeOption,
    handleBudgetChange,
    clearFetchQueue,
    clearTrip,
    setSelectedRouteIndex,
    toggleMobileExpanded
  } = routeActions;

  return (
    <div
      className={`absolute top-3 left-3 z-20 flex flex-col gap-2 bg-surface/90 backdrop-blur-md border border-edge rounded-xl shadow-lg text-ink transition-all sm:top-5 sm:left-5 sm:right-auto sm:w-[350px] sm:p-3 sm:max-h-[calc(100%-2.5rem)] sm:overflow-y-auto ${
        isMobileExpanded
          ? 'right-3 p-3 max-h-[calc(100%-1.5rem)] overflow-y-auto'
          : 'w-fit max-w-[calc(100%-1.5rem)] p-1.5'
      }`}
    >
      <RoutingOptionsHeader
        isMobileExpanded={isMobileExpanded}
        onToggleMobileExpanded={toggleMobileExpanded}
        onClear={clearTrip}
        budget={budget}
        panelId="routing-options-panel"
      />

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
          onOriginLabelChange={setOriginLabel}
          onDestinationLabelChange={setDestinationLabel}
          onOriginResult={handleOriginResult}
          onDestinationResult={handleDestinationResult}
          clearCount={clearCount}
          demoMode={demoMode}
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
          exactMaxTollCost={exactMaxTollCost}
          selectedRouteIndex={selectedRouteIndex}
          setSelectedRouteIndex={setSelectedRouteIndex}
        />
      </div>
    </div>
  );
};

export default RoutingOptionsCard;