import { Polygon, Popup, Tooltip } from "react-leaflet";
import { useEffect, useRef } from "react";
import { useMap } from "react-leaflet";
import "./ParkingLot.css";

//status colors
const statusStyles = {
    allowed: {
        color: "#22c55e",
        fillColor: "#22c55e",
        fillOpacity: 0.25,
        weight: 3,
        textColor: "#15803d",
    },
    restricted: {
        color: "#ef4444",
        fillColor: "#ef4444",
        fillOpacity: 0.25,
        weight: 3,
        textColor: "#b91c1c",
    },
    verify: {
        color: "#9ca3af",
        fillColor: "#9ca3af",
        fillOpacity: 0.25,
        weight: 3,
        textColor: "#4b5563",
    },
    unknown: {
        color: "#8B5CF6",
        fillColor: "#8B5CF6",
        fillOpacity: 0.25,
        weight: 3,
        textColor: "#4b5563",
    },
    paid: {
        color: "#3b82f6",
        fillColor: "#3b82f6",
        fillOpacity: 0.25,
        weight: 3,
        textColor: "#1d4ed8",
    },
    event: {
        color: "#f59e0b",
        fillColor: "#f59e0b",
        fillOpacity: 0.25,
        weight: 3,
        textColor: "#b45309",
    },
};

// labels
const statusLabels = {
    allowed: "Unrestricted",
    restricted: "Restricted",
    verify: "Verify Eligibility",
    unknown: "Unknown",
    paid: "Paid Parking",
    event: "Event Restrictions",
};

// permit category names
const permitLabels = {
    commuter: "Commuter",
    resident: "Resident",
    overnight: "Overnight Storage",
    faculty_staff: "Faculty / Staff",
    visitor: "Visitor",
    unknown: "Unverified",
};

// general enforcement hours
const restrictionLabels = {
    black_sign: "Mon–Fri, 7AM – 4PM",
    red_sign: "24 hours, 7 days a week",
    visitor_paid: "Daily, 7AM – 12AM",
};

function ParkingLot({ lot, status, reason, zoom, selectedLot }) {
    const map = useMap();
    const polygonRef = useRef(null);

    // gets the colors for the current parking status
    const style = statusStyles[status] || statusStyles.unknown;

    // gets the permit categories for this lot
    const permits = lot.permitCategory || [];

    // gets the normal enforcement hours
    const enforcementHours =
    restrictionLabels[lot.restrictionType] || "Check posted signs";


useEffect(() => {
    // only opens the popup for the selected parking lot
    if (selectedLot?.id !== lot.id) return;

    const polygon = polygonRef.current;
    if (!polygon) return;

    // opens the existing popup after the map finishes flying
    polygon.openPopup();

    // waits for the popup to appear on the screen
    const frame = requestAnimationFrame(() => {
        const popup = polygon.getPopup();
        const popupElement = popup?.getElement();

        if (!popupElement) return;

        // gets the popup and map positions
        const popupRect = popupElement.getBoundingClientRect();
        const mapRect = map.getContainer().getBoundingClientRect();

        // calculates how far the popup is from the center
        const offsetX =
            popupRect.left + popupRect.width / 2 -
            (mapRect.left + mapRect.width / 2);

        const offsetY =
            popupRect.top + popupRect.height / 2 -
            (mapRect.top + mapRect.height / 2);

        // moves the map once to center the popup
        map.panBy([offsetX, offsetY], {
            animate: false,
        });
    });

    return () => cancelAnimationFrame(frame);
    }, [selectedLot, lot.id, map]);

  return (
    <Polygon
        ref={polygonRef}
        positions={lot.coordinates}
        pathOptions={{
            color: style.color,
            weight: 3,
            fillColor: style.fillColor,
            fillOpacity: style.fillOpacity,
        }}
    >
    {zoom >= 16 && (
       <Tooltip
          permanent
          direction="center"
          className={`parking-lot-label parking-lot-label-${status}`}
          >
          {lot.code}
        </Tooltip>
        )}
            {/* parking information popup */}
            <Popup
                className="parking-popup"
                minWidth={400}
                maxWidth={500}
                autoPan={false}
            >
                <div className="parking-card">

                    {/* header lot name and status */}
                    <div className="parking-card-header">
                        <div>
                            <h3>{lot.displayName}</h3>
                            <span className="parking-card-code">
                                Lot Code: {lot.code}
                            </span>
                        </div>

                        <span
                            className={`parking-status parking-status-${status}`}
                        >
                            {statusLabels[status] || "Unknown"}
                        </span>
                    </div>

                    {/* lot description */}
                    {lot.description && (
                        <p className="parking-card-description">
                            {lot.description}
                        </p>
                    )}

                    <div className="parking-card-divider" />

                    {/* parking permit categories */}
                    <div className="parking-card-section">
                        <span className="parking-card-section-title">
                            PARKING CATEGORIES
                        </span>

                        <div className="parking-permits">
                            {permits.map((permit) => (
                                <span
                                    className="parking-permit-tag"
                                    key={permit}
                                >
                                    {permitLabels[permit] || permit}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* normal enforcement hours */}
                    <div className="parking-card-section">
                        <span className="parking-card-section-title">
                            NORMAL ENFORCEMENT
                        </span>

                        <p className="parking-card-value">
                            {enforcementHours}
                        </p>
                    </div>

                    {/*parking eligibility explanation */}
                    <div className="parking-card-result">
                        <strong>Your Parking Status</strong>
                        <p>
                            {reason ||
                                "Parking eligibility has not been verified."}
                        </p>
                    </div>

                    {/* Parking disclaimer */}
                    <p className="parking-card-disclaimer">
                        TerpPark can be wrong. Always follow
                        posted UMD DOTS signage and event restrictions.
                    </p>
                </div>
            </Popup>
        </Polygon>
    );
}

export default ParkingLot;