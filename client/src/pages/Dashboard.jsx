import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function Dashboard() {
  const navigate = useNavigate();
  const [trips, setTrips] = useState([]);

  const fetchTrips = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/trips`);
      setTrips(response.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchTrips();
  }, []);

  const handleDelete = async (tripId) => {
    const confirmed = window.confirm("Are you sure you want to delete this trip?");

    if (!confirmed) {
      return;
    }

    try {
      await axios.delete(`${API_URL}/api/trips/${tripId}`);
      setTrips((currentTrips) => currentTrips.filter((trip) => trip._id !== tripId));
      alert("Trip deleted successfully");
    } catch (err) {
      console.error(err);
      alert("Failed to delete trip");
    }
  };

  return (
    <div className="page-shell">
      <h1 className="page-title">My Trips</h1>
      <p className="page-subtitle">Your adventures, all in one vibrant view.</p>
      
      <button onClick={() => navigate("/add-trip")} style={{ marginBottom: "20px" }}>+ Add Trip</button>

      {trips.length === 0 ? (
        <p className="card">No trips found.</p>
      ) : (
        trips.map((trip) => (
          <div key={trip._id} className="card">
            <h3>{trip.title}</h3>
            <p><strong>Destination:</strong> {trip.destination}</p>
            {trip.description && <p>{trip.description}</p>}
            {trip.coverImage && (
              <div style={{ marginTop: 10 }}>
                <img src={trip.coverImage} alt={trip.title} style={{ width: "100%", maxWidth: 360, borderRadius: 8 }} onError={(e) => { e.target.style.display = 'none'; }} />
              </div>
            )}
            {trip.startDate && <p><strong>Start:</strong> {new Date(trip.startDate).toLocaleDateString()}</p>}
            {trip.endDate && <p><strong>End:</strong> {new Date(trip.endDate).toLocaleDateString()}</p>}
            {trip.rating && <p><strong>Rating:</strong> {trip.rating}/5</p>}
            <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
              <button onClick={() => navigate(`/edit-trip/${trip._id}`)}>Edit</button>
              <button onClick={() => handleDelete(trip._id)}>Delete</button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export default Dashboard;