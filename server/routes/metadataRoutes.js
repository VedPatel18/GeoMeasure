const express = require("express");
const pool = require("../db"); // PostgreSQL connection
const router = express.Router();

router.get("/extent/:tiffName", async (req, res) => {
    try {
        const { tiffName } = req.params;
        const result = await pool.query(
            "SELECT extent FROM metadata WHERE tiff_name = $1",
            [tiffName]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Metadata not found for this TIFF file." });
        }

        res.json({ extent: result.rows[0].extent });
    } catch (error) {
        console.error("Error fetching extent:", error);
        res.status(500).json({ error: "Failed to fetch extent" });
    }
});

module.exports = router;
