import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function EditTrip() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [destination, setDestination] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [rating, setRating] = useState("");

  const formatDateValue = (value) => {
    if (!value) {
      return "";
    }

    if (value instanceof Date) {
      return value.toISOString().slice(0, 10);
    }

    if (typeof value === "string") {
      return value.slice(0, 10);
    }

    return "";
  };

  useEffect(() => {
    const fetchTrip = async () => {
      try {
        const response = await axios.get(`${API_URL}/api/trips/${id}`);
        const trip = response.data;
        setTitle(trip.title || "");
        setDestination(trip.destination || "");
        setDescription(trip.description || "");
        setStartDate(formatDateValue(trip.startDate));
        setEndDate(formatDateValue(trip.endDate));
        setRating(trip.rating != null ? String(trip.rating) : "");
      } catch (error) {
        console.error(error);
        alert("Failed to load trip");
      }
    };

    if (id) {
      fetchTrip();
    }
  }, [id]);

  const handleUpdate = async (e) => {
    e.preventDefault();

    try {
      await axios.put(`${API_URL}/api/trips/${id}`, {
        title,
        destination,
        description,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        rating: rating ? Number(rating) : undefined,
        user: "6a621d6c6eae421cef608388",
      });

      alert("Trip updated successfully!");
      navigate("/dashboard");
    } catch (err) {
      console.error(err);
      alert("Failed to update trip");
    }
  };

  return (
    <div className="page-shell">
      <h2 className="page-title">Edit Trip</h2>
      <p className="page-subtitle">Update the details for this adventure.</p>

      <form onSubmit={handleUpdate}>
        <input type="text" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} required />

        <input type="text" placeholder="Destination" value={destination} onChange={(e) => setDestination(e.target.value)} required />

        <textarea placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} rows={4} />

        <label>
          Start date
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        </label>

        <label>
          End date
          <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
        </label>

        <input type="number" min="1" max="5" placeholder="Rating" value={rating} onChange={(e) => setRating(e.target.value)} />

        <button type="submit">Update Trip</button>
      </form>
    </div>
  );
}

export default EditTrip;