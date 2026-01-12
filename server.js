require('dotenv').config();
const express = require('express');
const multer = require('multer');
const fs = require('fs');
const { GoogleGenAI } = require("@google/genai"); // NEW: Unified SDK

const app = express();
const port = process.env.PORT || 3000;

// Initialize for 2026 Stable API
const ai = new GoogleGenAI({ 
    apiKey: process.env.API_KEY,
    apiVersion: 'v1' // Forced stable endpoint to avoid 404s
});

app.use(express.static('public'));
app.use(express.json());

const uploadDir = 'Upload/';
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);
const upload = multer({ dest: uploadDir });

app.post('/api/digitize', upload.single('mapImage'), async (req, res) => {
    let imagePath = null;
    try {
        if (!req.file) return res.status(400).json({ error: "No image uploaded." });
        imagePath = req.file.path;

        const locationContext = req.body.locationContext || 'Maharashtra';
        const imageData = fs.readFileSync(imagePath).toString("base64");

        // Use 'gemini-2.5-flash' - the current stable fast model
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash", 
            contents: [{
                role: "user",
                parts: [
                    { 
                        text: `
                            ACT AS A GIS PRECISION ENGINE. 
                            Location Context: ${locationContext}.
                            
                            CRITICAL INSTRUCTION FOR ACCURACY:
                            1. DO NOT ESTIMATE COORDINATES. Identify the exact geographic center of "${locationContext}" in Maharashtra.
                            2. Using the uploaded hand-drawn map, digitize every boundary line.
                            3. GEOSPATIAL ANCHORING: Map the central feature of the hand-drawn sketch exactly to the center of the village of ${locationContext}. 
                            4. PROPORTIONAL SCALING: Treat the scale of the hand-drawn sketch as relative to the immediate 500m x 500m area of the village.
                            5. COORDINATE LOCK: Every vertex in the resulting GeoJSON MUST fall within the legal boundaries of the Taluka and District mentioned in ${locationContext}.
                            
                            OUTPUT: Valid GeoJSON FeatureCollection ONLY. No conversational text.
                        ` 
                    }, // <--- FIXED: Added missing comma here
                    { inlineData: { data: imageData, mimeType: req.file.mimetype } }
                ]
            }]
        });

        // Simplified extraction for the Unified SDK (@google/genai)
        const responseText = response.text; 
        
        // Robust JSON cleaning (removes any markdown backticks if AI adds them)
        const jsonMatch = responseText.match(/\{[\s\S]*\}/);
        if (!jsonMatch) throw new Error("AI failed to generate a valid GeoJSON structure.");
        
        const geojson = JSON.parse(jsonMatch[0]);
        res.json(geojson);

    } catch (error) {
        console.error("SERVER ERROR:", error);
        res.status(500).json({ error: "Digitization Failed", details: error.message });
    } finally {
        if (imagePath && fs.existsSync(imagePath)) fs.unlinkSync(imagePath);
    }
});
app.listen(port, () => console.log(`🚀 Nakasha AI active at http://localhost:${port}`));