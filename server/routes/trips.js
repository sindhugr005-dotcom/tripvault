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

module.exports = router;