import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../api";

export default function ListingDetailsPage() {
  const { id } = useParams();
  const [listing, setListing] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      setError("");
      try {
        const res = await api.get(`/api/listings/${id}`);
        setListing(res.data);
      } catch (e) {
        setError(e?.response?.data?.error?.message || "Failed to load listing");
      }
    })();
  }, [id]);

  if (error) return <p style={{ color: "crimson" }}>{error}</p>;
  if (!listing) return <p>Loading...</p>;

  return (
    <div>
      <h3>{listing.name}</h3>
      <p>
        <b>Quantity:</b> {listing.quantity}
      </p>
      <p>
        <b>Pickup:</b> {listing.pickupCity}, {listing.pickupArea}
      </p>
      <p>
        <b>Status:</b> {listing.status}
      </p>
      <p>
        <b>Expiry photo:</b>{" "}
        <a href={listing.expiryPhotoUrl} target="_blank" rel="noreferrer">
          Open
        </a>
      </p>
      <p style={{ color: "#666" }}>
        <b>DonorId:</b> {listing.donorId}
      </p>
    </div>
  );
}
