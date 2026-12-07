"use client";

import { CircleMarker, MapContainer, TileLayer, useMapEvents } from "react-leaflet";

const CAMPUS_CENTER = [7.51, 4.53];
const CAMPUS_BOUNDS = [[7.47, 4.49], [7.55, 4.57]];

function MapClick({ onPick }) {
  useMapEvents({
    click(event) {
      onPick({ latitude: event.latlng.lat, longitude: event.latlng.lng });
    },
  });
  return null;
}

export default function VenueMapPicker({ point, onPick }) {
  const center = point ? [point.latitude, point.longitude] : CAMPUS_CENTER;

  return (
    <div className="overflow-hidden rounded-xl border border-violet-200">
      <MapContainer
        center={center}
        zoom={16}
        minZoom={14}
        maxZoom={19}
        maxBounds={CAMPUS_BOUNDS}
        className="h-64 w-full"
        scrollWheelZoom
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapClick onPick={onPick} />
        {point && (
          <CircleMarker center={center} radius={9} pathOptions={{ color: "#6d28d9", fillOpacity: 0.75 }} />
        )}
      </MapContainer>
    </div>
  );
}
