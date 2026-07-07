const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const gdal = require('gdal-async');
// const convertTiffToPng = require("../tiffProcessor");//Convert .tiff to PNG
const extractMetadata = require('../extractMetadata'); // Import metadata extraction
const calculateWidth = require("../calculatewidth"); //Calculate width of received polygon
const pool = require('../db'); // Import PostgreSQL connection
// const { exec } = require("child_process");

const router = express.Router();

// Set up storage for uploaded files
const upload = multer({ dest: 'uploads/' });

// Ensure processed_tiffs directory exists
const processedDir = path.join(__dirname, '../processed_tiffs');
if (!fs.existsSync(processedDir)) {
    fs.mkdirSync(processedDir);
}

// Upload and process TIFF file
router.post('/upload', upload.single('file'), async (req, res) => {
    try {
        console.log("Received upload request");
        if (!req.file) {
            console.log("No file received");
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const filePath = req.file.path;
        const fileName = path.parse(req.file.originalname).name;
        console.log(`File uploaded successfully: ${filePath}`);

        // Convert TIFF to PNG
        const outputFilePath = path.join(processedDir, `${fileName}.png`);
        console.log(`Processing file: ${fileName}, saving as PNG...`);

        const dataset = gdal.open(filePath);
        const driver = gdal.drivers.get('PNG');
        const outputDataset = driver.createCopy(outputFilePath, dataset);
        outputDataset.close();
        dataset.close();

        console.log(`File converted and saved successfully: ${outputFilePath}`);

        // Extract metadata and store in PostgreSQL
        const metadata = await extractMetadata(filePath, req.file.originalname);
        console.log(`Extracted metadata: ${JSON.stringify(metadata)}`);

        res.json({ 
            message: 'File processed successfully',
            filePath: `/processed_tiffs/${fileName}.png`
        });
    } catch (error) {
        console.error("Error processing file:", error);
        res.status(500).json({ error: 'File processing failed' });
    }
});




// router.post("/upload", upload.single("file"), async (req, res) => {
//     try {
//         console.log("Received upload request");
//         if (!req.file) {
//             console.log("No file received");
//             return res.status(400).json({ error: "No file uploaded" });
//         }

//         const filePath = req.file.path;
//         const fileName = path.parse(req.file.originalname).name;
//         console.log(`File uploaded successfully: ${filePath}`);

//         // Convert TIFF to PNG using a child process
//         console.log(`Processing file: ${fileName}, saving as PNG...`);
//         const outputFilePath = await convertTiffToPng(filePath, processedDir);
//         console.log(`File converted and saved successfully: ${outputFilePath}`);

//         // Extract metadata
//         const metadata = await extractMetadata(filePath, req.file.originalname);
//         console.log(`Extracted metadata: ${JSON.stringify(metadata)}`);

//         res.json({
//             message: "File processed successfully",
//             filePath: `/processed_tiffs/${fileName}.png`,
//         });
//     } catch (error) {
//         console.error("Error processing file:", error);
//         res.status(500).json({ error: "File processing failed" });
//     }
// });



router.post("/calculate-width", async (req, res) => {
    try {
        const { coordinates, tiffName } = req.body; // Expect tiffName from frontend

        if (!coordinates || coordinates.length === 0 || !tiffName) {
            return res.status(400).json({ message: "Invalid input data" });
        }

        // Fetch metadata from database
        const metadataQuery = await pool.query("SELECT * FROM metadata WHERE tiff_name = $1", [tiffName]);

        if (metadataQuery.rows.length === 0) {
            return res.status(404).json({ message: "Metadata not found for this TIFF" });
        }

        // const metadata = metadataQuery.rows[0];

        const { transformedCoords, width } = calculateWidth(coordinates);

        // console.log("Transformed Coordinates:", transformedCoords);
        // console.log("Calculated Width:", width);

        res.json({ 
            success: true, 
            message: "Width calculated successfully", 
            width, 
            transformedCoords 
        });
    } catch (error) {
        console.error("Error processing coordinates:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});

// Serve processed image files
router.get('/get-image/:filename', (req, res) => {
    console.log('hello');
    const { filename } = req.params;
    console.log(`Received request for image: ${filename}`);
    const filePath = path.join(processedDir, filename);

    if (fs.existsSync(filePath)) {
        console.log(`Serving file: ${filePath}`);
        res.sendFile(filePath);
    } else {
        console.log(`File not found: ${filePath}`);
        res.status(404).json({ error: 'File not found' });
    }
});

module.exports = router;


