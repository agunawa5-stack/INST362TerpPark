
import { useState, useRef, useEffect } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";

import { parkingLots } from "../data/parkingLots";
import { getParkingStatus } from "../utils/parkingRules";
import "./ParkingSearch.css";

// colors for each parking status
const statusColors = {
    allowed: "#22c55e",
    restricted: "#ef4444",
    verify: "#9ca3af",
    unknown: "#9ca3af",
    paid: "#3b82f6",
    event: "#f59e0b",
};

function ParkingSearch({ filters, onSelectLot }) {
    const map = useMap();

    const [searchTerm, setSearchTerm] = useState("");
    const [showResults, setShowResults] = useState(false);

    const searchRef = useRef(null);

    // gets what the user typed and makes it lowercase
    const query = searchTerm.trim().toLowerCase();

    // finds parking lots that match the name or lot code
    const matchingLots = query
        ? parkingLots.filter((lot) => {
            return (
                lot.code.toLowerCase().includes(query) ||
                lot.displayName.toLowerCase().includes(query)
            );
        })
        : parkingLots.filter((lot) =>
            ["MV", "RDG", "SDG", "1B", "1C", "11B"].includes(lot.code)
        );

    // removes duplicate parking lots based on their lot code
    const uniqueLots = [
        ...new Map(
            matchingLots.map((lot) => [lot.code, lot])
        ).values(),
    ];

    // shows a maximum of six results
    const searchResults = uniqueLots.slice(0, 6);

    // stops the map from moving when using the search bar
    // also closes the results when the user clicks outside
    useEffect(() => {
        const container = searchRef.current;

        if (!container) return;

        L.DomEvent.disableClickPropagation(container);
        L.DomEvent.disableScrollPropagation(container);

        // checks if the user clicked outside the search bar
        function handleOutsideClick(event) {
            if (!container.contains(event.target)) {
                setShowResults(false);
            }
        }

        // listens for clicks outside the search bar
        document.addEventListener("pointerdown", handleOutsideClick);

        return () => {
            document.removeEventListener(
                "pointerdown",
                handleOutsideClick
            );
        };
    }, []);


    function handleSelectLot(lot) {
        // gets the boundaries of the selected parking lot
        const bounds = L.latLngBounds(lot.coordinates);

        // waits for the map to finish flying before opening the popup
        map.once("moveend", () => {
            onSelectLot(lot.id);
        });

        // moves the map to the selected parking lot
        map.flyToBounds(bounds, {
            padding: [70, 70],
            maxZoom: 17,
            duration: 0.8,
        });

        // updates the search bar and closes suggestions
        setSearchTerm(lot.displayName);
        setShowResults(false);
    }


    return (
        <div className="parking-search" ref={searchRef}>

            {/* search bar where the user types a lot name or code */}
            <div className="parking-search-input-container">
                <span className="parking-search-icon">
                    &#9906;
                </span>

                <input
                    type="text"
                    value={searchTerm}
                    placeholder="Search parking lots..."
                    aria-label="Search parking lots by code or name"
                    onChange={(event) => {
                        setSearchTerm(event.target.value);
                        setShowResults(true);
                    }}
                    onFocus={() => setShowResults(true)}
                    onKeyDown={(event) => {
                        // selects the first result when pressing enter
                        if (
                            event.key === "Enter" &&
                            searchResults.length > 0
                        ) {
                            handleSelectLot(searchResults[0]);
                        }

                        // closes the results when pressing escape
                        if (event.key === "Escape") {
                            setShowResults(false);
                        }
                    }}
                />

                {/* clears the search bar */}
                {searchTerm && (
                    <button
                        type="button"
                        className="parking-search-clear"
                        onClick={() => {
                            setSearchTerm("");
                            setShowResults(false);
                        }}
                        aria-label="Clear search"
                    >
                        ×
                    </button>
                )}
            </div>

           
            {/* shows the matching parking lots under the search bar */}
            {showResults && (
                <div className="parking-search-results">
                    {searchResults.length > 0 ? (
                        searchResults.map((lot) => {
                            // gets the parking status using the current filters
                            const result = getParkingStatus(lot, filters);

                            // gets the color based on the parking status
                            const dotColor =
                                statusColors[result.status] || "#9ca3af";

                            return (
                                <button
                                    key={lot.id}
                                    type="button"
                                    className="parking-search-result"
                                    onClick={() => handleSelectLot(lot)}
                                >
                                    {/* shows the parking status color */}
                                    <span
                                        className="parking-search-result-icon"
                                        style={{
                                            backgroundColor: dotColor,
                                        }}
                                    />

                                    <span className="parking-search-result-info">
                                        <strong>{lot.displayName}</strong>
                                        <small>
                                            Lot Code: {lot.code}
                                        </small>
                                    </span>
                                </button>
                            );
                        })
                    ) : (
                        // shows a message if no parking lots match
                        <div className="parking-search-empty">
                            No matching parking lots found.
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export default ParkingSearch;
