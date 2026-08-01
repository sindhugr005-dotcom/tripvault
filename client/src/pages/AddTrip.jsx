import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function AddTrip() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [destination, setDestination] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [rating, setRating] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await axios.post(`${API_URL}/api/trips`, {
        title,
        destination,
        description,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        rating: rating ? Number(rating) : undefined,
        user: "6a621d6c6eae421cef608388",
      });

      alert("Trip added successfully");

      setTitle("");
      setDestination("");
      setDescription("");
      setStartDate("");
      setEndDate("");
      setRating("");
      navigate("/dashboard");
    } catch (error) {
      console.error(error);
      alert("Trip not added");
    }
  };

  return (
    <div className="page-shell">
      <h1 className="page-title">Add Trip</h1>
      <p className="page-subtitle">Capture your next getaway in a few colorful details.</p>

      <form onSubmit={handleSubmit}>
        <input type="text" placeholder="Trip title" value={title} onChange={(e) => setTitle(e.target.value)} required />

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

        <input type="number" min="1" max="5" placeholder="Rating (1-5)" value={rating} onChange={(e) => setRating(e.target.value)} />

        <button type="submit">Add Trip</button>
      </form>
    </div>
  );
}

export default AddTrip;