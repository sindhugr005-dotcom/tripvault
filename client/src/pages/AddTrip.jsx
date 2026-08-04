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
  const [image, setImage] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      // Create trip (JSON) first to get an ID from the server
      const tripPayload = {
        title,
        destination,
        description,
        startDate,
        endDate,
        rating,
        user: "6a621d6c6eae421cef608388",
      };

      const createRes = await axios.post(`${API_URL}/api/trips`, tripPayload);
      const tripId = createRes.data._id || createRes.data.id;

      // If the user selected an image, upload it to the dedicated upload endpoint
      if (image && tripId) {
        try {
          const imageForm = new FormData();
          imageForm.append("image", image);

          await axios.post(`${API_URL}/api/trips/${tripId}/upload`, imageForm);
        } catch (uploadErr) {
          console.error("Image upload failed:", uploadErr.response?.data || uploadErr.message || uploadErr);
          // Do not fail the whole operation if image upload fails; trip was already created
          alert("Trip added but image upload failed (see console).");
          setTitle("");
          setDestination("");
          setDescription("");
          setStartDate("");
          setEndDate("");
          setRating("");
          return navigate("/dashboard");
        }
      }

      alert("Trip added successfully");

      setTitle("");
      setDestination("");
      setDescription("");
      setStartDate("");
      setEndDate("");
      setRating("");
      navigate("/dashboard");
    } catch (error) {
      console.error("Add trip failed:", error.response?.data || error.message || error);
      const msg =
        error.response?.data?.message || error.response?.data || error.message || "Trip not added";
      alert(`Trip not added: ${msg}`);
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
<input
  type="number"
  min="1"
  max="5"
  placeholder="Rating (1-5)"
  value={rating}
  onChange={(e) => setRating(e.target.value)}
/>

<input
  type="file"
  onChange={(e) => setImage(e.target.files[0])}
/>

<button type="submit">Add Trip</button>
      </form>
    </div>
  );
}

export default AddTrip;