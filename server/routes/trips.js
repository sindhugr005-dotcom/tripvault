const upload = require("../middleware/upload");
const cloudinary = require("../config/cloudinary");
const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Trip = require("../models/trip");

let memoryTrips = [];

const isDatabaseReady = () => mongoose.connection.readyState === 1;

const normalizeTrip = (trip) => ({
  ...trip,
  _id: trip._id || trip.id,
});

const createMemoryTrip = (tripData) => {
  const trip = {
    _id: Date.now().toString(),
    ...tripData,
  };

  memoryTrips.push(trip);
  return trip;
};

const updateMemoryTrip = (tripId, tripData) => {
  const tripIndex = memoryTrips.findIndex((trip) => trip._id === tripId);

  if (tripIndex === -1) {
    return null;
  }

  memoryTrips[tripIndex] = { ...memoryTrips[tripIndex], ...tripData };
  return memoryTrips[tripIndex];
};

const deleteMemoryTrip = (tripId) => {
  const tripIndex = memoryTrips.findIndex((trip) => trip._id === tripId);

  if (tripIndex === -1) {
    return null;
  }

  const [deletedTrip] = memoryTrips.splice(tripIndex, 1);
  return deletedTrip;
};

// Create Trip
router.post("/", async (req, res) => {
  if (!isDatabaseReady()) {
    const trip = createMemoryTrip(req.body);
    return res.status(201).json(normalizeTrip(trip));
  }

  try {
    const trip = new Trip(req.body);
    await trip.save();
    res.status(201).json(trip);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get All Trips
router.get("/", async (req, res) => {
  if (!isDatabaseReady()) {
    return res.json(memoryTrips.map(normalizeTrip));
  }

  try {
    const trips = await Trip.find();
    res.json(trips);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get Single Trip
router.get("/:id", async (req, res) => {
  if (!isDatabaseReady()) {
    const trip = memoryTrips.find((item) => item._id === req.params.id);

    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    return res.json(normalizeTrip(trip));
  }

  try {
    const trip = await Trip.findById(req.params.id);

    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    res.json(trip);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update Trip
router.put("/:id", async (req, res) => {
  if (!isDatabaseReady()) {
    const trip = updateMemoryTrip(req.params.id, req.body);

    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    return res.json(normalizeTrip(trip));
  }

  try {
    const trip = await Trip.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });

    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    res.json(trip);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete Trip
router.delete("/:id", async (req, res) => {
  if (!isDatabaseReady()) {
    const trip = deleteMemoryTrip(req.params.id);

    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    return res.json({ message: "Trip deleted successfully" });
  }

  try {
    const trip = await Trip.findByIdAndDelete(req.params.id);

    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    res.json({ message: "Trip deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/:id/upload', upload.single('image'), async (req, res) => {
  try {
    // Build a data URI from the uploaded buffer (multer.memoryStorage)
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const dataUri = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;

    // If DB isn't ready, update the in-memory trip store
    if (!isDatabaseReady()) {
      const tripIndex = memoryTrips.findIndex((t) => t._id === req.params.id);

      if (tripIndex === -1) {
        return res.status(404).json({ message: 'Trip not found' });
      }

      try {
        console.log('Attempting Cloudinary upload for trip', req.params.id);
        const result = await cloudinary.uploader.upload(dataUri);
        console.log('Cloudinary upload result:', !!result && result.secure_url ? 'ok' : 'no-url');

        memoryTrips[tripIndex].coverImage = result.secure_url;
        memoryTrips[tripIndex].photos = memoryTrips[tripIndex].photos || [];
        memoryTrips[tripIndex].photos.push(result.secure_url);

        return res.status(200).json(memoryTrips[tripIndex]);
      } catch (cloudErr) {
        console.error('Cloudinary upload error (will fallback):', cloudErr && cloudErr.message ? cloudErr.message : cloudErr);
        // fallback to local file save
        try {
          console.log('Starting local fallback save for trip', req.params.id);
          const fs = require("fs");
          const path = require("path");

          const uploadsDir = path.join(__dirname, "..", "public", "uploads");
          fs.mkdirSync(uploadsDir, { recursive: true });

          const ext = req.file.mimetype.split("/")[1] || "bin";
          const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
          const filePath = path.join(uploadsDir, filename);

          fs.writeFileSync(filePath, req.file.buffer);

          const publicUrl = `${req.protocol}://${req.get("host")}/uploads/${filename}`;

          memoryTrips[tripIndex].coverImage = publicUrl;
          memoryTrips[tripIndex].photos = memoryTrips[tripIndex].photos || [];
          memoryTrips[tripIndex].photos.push(publicUrl);

          return res.status(200).json(memoryTrips[tripIndex]);
        } catch (fsErr) {
          console.error("Cloudinary upload failed and local fallback failed:", fsErr);
          return res.status(500).json({ message: fsErr.message || cloudErr.message });
        }
      }
    }

    // Normal DB-backed flow
    const trip = await Trip.findById(req.params.id);

    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    try {
      const result = await cloudinary.uploader.upload(dataUri);

      trip.coverImage = result.secure_url;
      trip.photos.push(result.secure_url);

      await trip.save();

      return res.status(200).json(trip);
    } catch (cloudErr) {
      // Cloudinary failed (possibly invalid credentials). Fallback to saving locally.
      try {
        const fs = require("fs");
        const path = require("path");

        const uploadsDir = path.join(__dirname, "..", "public", "uploads");
        fs.mkdirSync(uploadsDir, { recursive: true });

        const ext = req.file.mimetype.split("/")[1] || "bin";
        const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
        const filePath = path.join(uploadsDir, filename);

        fs.writeFileSync(filePath, req.file.buffer);

        const publicUrl = `${req.protocol}://${req.get("host")}/uploads/${filename}`;

        trip.coverImage = publicUrl;
        trip.photos.push(publicUrl);

        await trip.save();

        return res.status(200).json(trip);
      } catch (fsErr) {
        console.error("Cloudinary upload failed and local fallback failed:", fsErr);
        return res.status(500).json({ message: fsErr.message || cloudErr.message });
      }
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;