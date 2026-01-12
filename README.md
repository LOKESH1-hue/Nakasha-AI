# 📍 Nakasha AI: Bridging Ancestral Lands with Digital Rights

**HARA Hackers** | *Transforming paper sketches into digital land records.*

---

## 🌟 The Vision
In many rural and tribal regions of Maharashtra, land ownership is documented only through unofficial, hand-drawn paper sketches. These records are invisible to modern digital government systems (like Mahabhulekh), leaving families legally vulnerable and excluded from financial services.
#Hindustan Times News
**Nakasha AI** bridges this digital divide. By leveraging **Multimodal Generative AI**, we provide an instant "Vision-to-Map" pipeline that converts a simple photo of a paper sketch into a high-precision, georeferenced digital boundary layer.

## 🚀 Key Features
* **AI Vision Digitization:** Uses Gemini Flash to interpret unstructured visual data from paper.
* **Semantic Anchoring:** Automatically locks coordinates to specific Village/Taluka centers to prevent mismatches.
* **Satellite Overlay:** Renders digitized plots directly onto Google Satellite imagery.
* **Precision Math:** Instant area calculation in **Hectares** and **Acres** using the WGS84 ellipsoid model.
* **Standardized Output:** Generates industry-standard **GeoJSON** compatible with government GIS tools.

---

## 🛠️ Tech Stack
* **AI Engine:** [Google Gemini 2.5 Flash](https://ai.google.dev/) (Multimodal Reasoning)
* **Mapping:** [Google Maps Platform](https://mapsplatform.google.com/) (Maps JavaScript API, Geocoding, Data Layer)
* **Geospatial Library:** [Turf.js](https://turfjs.org/) (Spatial analysis)
* **Backend:** Node.js, Express
* **Frontend:** HTML5, CSS, JavaScript 

---

## ⚙️ Installation & Setup

Follow these steps to run Nakasha AI locally:

### 1. Clone the Repository
```bash
git clone [https://github.com/YOUR_USERNAME/Nakasha-AI.git](https://github.com/YOUR_USERNAME/Nakasha-AI.git)
cd Nakasha-AI

npm install
PORT=3000
node server.js

The Team: HARA Hackers
Shambhavi Deshpande and Lokesh Pawar
