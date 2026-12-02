
import { useState } from "react";
import { MapContainer, TileLayer, ZoomControl } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "./App.css";

import MapResize from "./components/MapResize";
import ParkingLot from "./components/ParkingLot";
import ParkingFilters from "./components/ParkingFilters";
import PolygonDrawer from "./components/PolygonDrawer";
import { getCurvedPolygon } from "./utils/polygonCurves";
import { parkingLots } from "./data/parkingLots";
import { getParkingStatus } from "./utils/parkingRules";
import ParkingLegend from "./components/ParkingLegend";
import { useMapEvents } from "react-leaflet";
import { getCurrentDateTime } from "./utils/dateTime";
import ParkingSearch from "./components/ParkingSearch";
import ParkingTimeBar from "./components/ParkingTimeBar";

// Campus boundaries to restrict map panning
const campusBounds = [
  [38.974, -76.960],
  [39.005, -76.925],
];

function ZoomTracker({ setZoom }) {
    useMapEvents({
        zoomend(event) {
            setZoom(event.target.getZoom());
        },
    });

    return null;
}

function App() {
  const [parkingType, setParkingType] = useState("visitor");
  const [selectedPermit, setSelectedPermit] = useState("");
  const [assignedLots, setAssignedLots] = useState([]);
  const [selectedLot, setSelectedLot] = useState(null);
  const [selectedDateTime, setSelectedDateTime] = useState(
    getCurrentDateTime);
  const [zoom, setZoom] = useState(16);
  const [savedPolygons, setSavedPolygons] = useState([]);
  
  // Controls whether map clicks add polygon points
  const [drawingEnabled, setDrawingEnabled] = useState(false);

  // Coordinates collected by clicking the map
  const [points, setPoints] = useState([]);
  const [curveControls, setCurveControls] = useState({});

  // turns the polygon drawing tools on or off
  const showDrawingTools = false;

  // Remove the most recently added coordinate
  function undoPoint() {
    setPoints((previousPoints) => previousPoints.slice(0, -1));
    setCurveControls({});
  }

  // Copy coordinates for use in parkingLots.js
  async function copyCoordinates() {
    if (points.length < 3) {
    alert("Please draw at least 3 points first.");
    return;
  }

  // Convert curved edges into regular coordinates
  const coordinates = getCurvedPolygon(
    points,
    curveControls
  );

  try {
    await navigator.clipboard.writeText(
      JSON.stringify(coordinates)
    );

    alert("Coordinates copied!");
  } catch (error) {
    console.error("Could not copy coordinates:", error);
    alert("Could not copy coordinates.");
    }
  } 


  function saveAndNewPolygon() {
    if (points.length < 3) {
      alert("Please draw at least 3 points.");
      return;
    }

    // Save the complete shape, including curved edges
    const coordinates = getCurvedPolygon(
      points,
      curveControls
    );

    setSavedPolygons((previous) => [
      ...previous,
      {
        id: crypto.randomUUID(),
        coordinates,
      },
    ]);

  // Prepare a fresh polygon
  setPoints([]);
  setCurveControls({});
}


  console.log("App is running!");
  console.log(
    "CARTO key loaded:",
    Boolean(import.meta.env.VITE_CARTO_KEY)
  );

const filters = {
  parkingType,
  selectedPermit,
  assignedLots,
  parkingTime: "later",
  selectedDateTime,
};

  return (
    <div className="map-wrapper">
      {/* Developer-only drawing toolbar */}
      {import.meta.env.DEV && showDrawingTools && (
      <div className="drawing-controls">
        <button
          onClick={() => setDrawingEnabled(!drawingEnabled)}
        >
          {drawingEnabled ? "Stop Drawing" : "Start Drawing"}
        </button>

        <button
          onClick={undoPoint}
          disabled={points.length === 0}
        >
          Undo Point
        </button>

        <button
          onClick={() => {
            setPoints([]);
            setCurveControls({});
          }}
        >
          Clear
        </button>

        <button
          onClick={copyCoordinates}
          disabled={points.length < 3}
        >
          Copy Coordinates
        </button>
        <button
          onClick={saveAndNewPolygon}
          disabled={points.length < 3}
        >
          Save & New Polygon
        </button>

        {import.meta.env.DEV && savedPolygons.length > 0 && (
          <div className="saved-polygon-panel">
            <h3>Saved Polygons</h3>

            {savedPolygons.map((polygon, index) => (
              <div key={polygon.id} className="saved-polygon-item">
                <span>Polygon {index + 1}</span>

                <button
                  onClick={() => {
                    navigator.clipboard.writeText(
                      JSON.stringify(polygon.coordinates)
                    );
                  }}
                >
                  Copy
                </button>

                <button
                  onClick={() => {
                    setSavedPolygons((previous) =>
                      previous.filter(
                        (item) => item.id !== polygon.id
                      )
                    );
                  }}
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    )}

      <MapContainer
        center={[38.9869, -76.9426]}
        zoom={16}
        minZoom={14}
        maxZoom={18}
        maxBounds={campusBounds}
        maxBoundsViscosity={1.0}
        scrollWheelZoom={true}
        zoomControl={false}
        style={{ height: "100%", width: "100%" }}
      >

        <MapResize />
        <ZoomTracker setZoom={setZoom} />
        <ZoomControl position="topright" />

        <ZoomControl position="topright" />

        {/* holds the search bar and filters on the same row */}
        <div className="map-top-controls">
          <ParkingSearch
            filters={filters}
            onSelectLot={(lotId) => setSelectedLot({ id: lotId })}
          />

          <ParkingFilters
            parkingType={parkingType}
            setParkingType={setParkingType}
            selectedPermit={selectedPermit}
            setSelectedPermit={setSelectedPermit}
            assignedLots={assignedLots}
            setAssignedLots={setAssignedLots}
          />
        </div>


        <TileLayer
          attribution="&copy; OpenStreetMap contributors &copy; CARTO"
          url={`https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png?key=${import.meta.env.VITE_CARTO_KEY}`}
          maxNativeZoom={18}
          maxZoom={20}
        />

        {/* Display parking lots based on selected filters */}
        {parkingLots.map((lot) => {
          const result = getParkingStatus(lot, filters);
          return (
            <ParkingLot
              key={lot.id}
              lot={lot}
              status={result.status}
              reason={result.reason}
              zoom={zoom}
              selectedLot={selectedLot}
            />
          );
        })}

        {/* Developer drawing layer */}
        {import.meta.env.DEV && showDrawingTools && (
          <PolygonDrawer
            enabled={drawingEnabled}
            points={points}
            setPoints={setPoints}
            curveControls={curveControls}
            setCurveControls={setCurveControls}
            savedPolygons={savedPolygons}
          />
        )}
      </MapContainer>

      <ParkingTimeBar
        selectedDateTime={selectedDateTime}
        setSelectedDateTime={setSelectedDateTime}
      />

      <ParkingLegend />

    </div>
  );
}

export default App;
