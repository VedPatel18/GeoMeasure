# POLYGON_WIDTH : Raster-Based Dimension Estimation Engine

A full-stack geospatial application designed to ingest raw TIFF datasets, extract structural metadata, and provide high-precision distance and measurement analytics through an interactive web interface.

## 🌍 Overview

**POLYGON_WIDTH** solves the challenge of estimating real-world dimensions directly from raw raster images. By utilizing a custom GDAL pipeline, the engine separates heavy visual layers from underlying geographic structural metadata. 

When a user interacts with the frontend map, custom coordinate translation logic maps their raw screen pixel selections into precise geographic coordinates, allowing for accurate, on-the-fly dimension calculations and polygon width estimations.

---

## ✨ Key Features

- **Automated GDAL Pipeline:** Ingests raw geospatial TIFFs and processes them on the backend, optimizing the data for web delivery.
- **Relational Metadata Storage:** Extracts and normalizes structural metadata from raster files into PostgreSQL, ensuring fast query performance without bogging down the database with heavy image blobs.
- **Precision Coordinate Translation:** Maps raw user pixel clicks (X/Y) on the frontend directly to real-world geographic coordinates (Latitude/Longitude).
- **Measurement Analytics:** Enables high-precision distance and polygon dimension calculations based on translated coordinates.

---

## 🛠️ Tech Stack

- **Frontend:** React, CSS, OpenLayers (Geospatial Mapping)
- **Backend:** Node.js, Express
- **Geospatial Processing:** GDAL (Geospatial Data Abstraction Library)
- **Database:** PostgreSQL (with `pg` connection pooling)

---

## 🚀 Getting Started

Follow these steps to set up and run the application locally.

### Prerequisites
- [Node.js](https://nodejs.org/) (v16+ recommended)
- [PostgreSQL](https://www.postgresql.org/)
- **GDAL** installed and configured on your system environment variables.

### 💻 Backend Setup (`server`)

1. Navigate to the server directory:
```bash
cd server
```

2. Install the backend dependencies:
```bash
npm install
```

3. Configure Environment Variables:
Create a `.env` file inside the `server` directory:
```env
DB_USER=postgres
DB_HOST=localhost
DB_NAME=Polygon_width
DB_PASSWORD=your_database_password
DB_PORT=5432
```

4. Start the backend server:
```bash
npm start
```

### 🌐 Frontend Setup (`client`)

1. Open a new terminal window and navigate to the client directory:
```bash
cd client
```

2. Install the frontend dependencies:
```bash
npm install
```

3. Start the React development server:
```bash
npm start
```

---

## 📁 Project Structure

```text
POLYGON_WIDTH/
├── client/               # React frontend & OpenLayers integration
└── server/               # Node.js API, GDAL processing, & Database logic
    ├── processed_tiffs/  # Local storage for optimized map layers (Git-ignored)
    └── uploads/          # Temporary storage for raw geospatial data (Git-ignored)
```