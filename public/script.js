/**
 * Project: Nakasha AI
 * Description: Finalized Frontend Logic with 3-Tier Hierarchy (District -> Taluka -> Village)
 */

let map;
let maharashtraData = {}; // Global variable to store fetched data

// 1. Initialize Google Maps
async function initMap() {
    try {
        const { Map } = await google.maps.importLibrary("maps");
        map = new Map(document.getElementById("map"), {
            center: { lat: 19.6633, lng: 74.2179 },
            zoom: 7,
            mapTypeId: 'satellite',
            streetViewControl: false,
            mapTypeControl: true
        });
        console.log("📍 Google Map Initialized.");
    } catch (error) {
        console.error("❌ Google Maps failed to load:", error);
    }
}
window.initMap = initMap;

// 2. Fetch Hierarchical Location Data
async function loadLocationData() {
    try {
        const response = await fetch('maharashtra_data.json');
        if (!response.ok) throw new Error("Could not load location data file.");
        maharashtraData = await response.json();
        console.log("📂 Geographic data loaded successfully.");
    } catch (error) {
        console.error("❌ Failed to load maharashtra_data.json:", error);
    }
}
loadLocationData();

// 3. Dynamic Dropdown Logic
function updateTalukas(district) {
    const talukaSelect = document.getElementById('talukaSelect');
    const villageSelect = document.getElementById('villageSelect');
    
    // Reset following dropdowns
    talukaSelect.innerHTML = '<option value="">--Choose Taluka--</option>';
    villageSelect.innerHTML = '<option value="">--Choose Village--</option>';
    villageSelect.disabled = true;

    if (district && maharashtraData[district]) {
        talukaSelect.disabled = false;
        Object.keys(maharashtraData[district]).forEach(taluka => {
            const option = document.createElement('option');
            option.value = taluka;
            option.textContent = taluka;
            talukaSelect.appendChild(option);
        });
    } else {
        talukaSelect.disabled = true;
    }
}

function updateVillages(taluka) {
    const districtSelect = document.getElementById('districtSelect');
    const villageSelect = document.getElementById('villageSelect');
    const district = districtSelect.value;
    
    villageSelect.innerHTML = '<option value="">--Choose Village--</option>';

    if (district && taluka && maharashtraData[district][taluka]) {
        villageSelect.disabled = false;
        maharashtraData[district][taluka].forEach(village => {
            const option = document.createElement('option');
            option.value = village;
            option.textContent = village;
            villageSelect.appendChild(option);
        });
    } else {
        villageSelect.disabled = true;
    }
}

// 4. Digitization Process
async function processMap() {
    const fileInput = document.getElementById('mapUpload');
    const district = document.getElementById('districtSelect').value;
    const taluka = document.getElementById('talukaSelect').value;
    const village = document.getElementById('villageSelect').value;
    const loadingSpinner = document.getElementById('loadingSpinner');

    if (!fileInput || !fileInput.files[0]) return alert("Please upload a map first!");
    if (!district || !taluka || !village) {
        return alert("Please select District, Taluka, and Village to anchor the map.");
    }
    if (!map) return alert("Map is not initialized yet.");

    if (loadingSpinner) loadingSpinner.classList.remove('hidden');

    const formData = new FormData(); 
    formData.append('mapImage', fileInput.files[0]);
    
    // Updated Location Context for precise AI anchoring
    const locationContext = `${village}, Taluka: ${taluka}, District: ${district}, Maharashtra`;
    formData.append('locationContext', locationContext);

    try {
    const response = await fetch('/api/digitize', {
        method: 'POST',
        body: formData 
    });

    if (!response.ok) throw new Error(`Server Error: ${response.status}`);

    const result = await response.json();
    
    if (result && (result.type === "FeatureCollection" || result.type === "Feature")) {
        // 1. Clear old data from the map
        map.data.forEach(feature => map.data.remove(feature));

        // 2. Add and Style the new GeoJSON
        map.data.addGeoJson(result);
        map.data.setStyle({
            fillColor: '#2e7d32',
            strokeColor: '#1b5e20',
            strokeWeight: 3,
            fillOpacity: 0.4
        });

        // 3. NEW: Calculate and Display Area in the bottom-right overlay
        updateAreaDisplay(result);

        // 4. Zoom to the newly digitized data
        const bounds = new google.maps.LatLngBounds();
        map.data.forEach(feature => {
            feature.getGeometry().forEachLatLng(latlng => bounds.extend(latlng));
        });
        if (!bounds.isEmpty()) map.fitBounds(bounds);

        alert("Digitization Success!");
    } else {
        throw new Error("Invalid GeoJSON structure received.");
    }
} catch (error) {
        console.error("Digitization failed:", error);
        alert(`Digitization failed: ${error.message}`);
    } finally {
        if (loadingSpinner) loadingSpinner.classList.add('hidden');
    }
}

// 5. DOM Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    // A. File Selection
    const mapUpload = document.getElementById('mapUpload');
    if (mapUpload) {
        mapUpload.addEventListener('change', (e) => {
            document.getElementById('fileName').textContent = e.target.files[0]?.name || "Click to select file...";
        });
    }

    // B. District Select
    document.getElementById('districtSelect').addEventListener('change', (e) => {
        updateTalukas(e.target.value);
    });

    // C. Taluka Select
    document.getElementById('talukaSelect').addEventListener('change', (e) => {
        updateVillages(e.target.value);
    });

    // D. Digitize Button (Ensure ID matches your HTML)
    const digitizeBtn = document.getElementById('digitizeBtn');
    if (digitizeBtn) digitizeBtn.addEventListener('click', processMap);

    // E. Mahabhulekh Link
    document.getElementById('mahabhulekhBtn').addEventListener('click', () => {
        window.open("https://bhulekh.mahabhumi.gov.in/", '_blank');
    });
});
function updateAreaDisplay(geoJson) {
    try {
        // Calculate area in square meters using Turf.js
        const areaInSqMeters = turf.area(geoJson);

        // Convert to Hectares (1 ha = 10,000 m2) and Acres (1 ac = 4046.86 m2)
        const hectares = areaInSqMeters / 10000;
        const acres = areaInSqMeters / 4046.86;

        // Update the floating overlay in the bottom-right
        document.getElementById('hectaresVal').textContent = hectares.toFixed(3);
        document.getElementById('acresVal').textContent = acres.toFixed(3);
        
        // Make the results visible
        document.getElementById('areaResults').classList.remove('hidden');
    } catch (error) {
        console.error("Area Calculation Error:", error);
    }
}