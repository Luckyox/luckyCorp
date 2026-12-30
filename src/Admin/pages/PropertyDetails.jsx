import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  BedDouble,
  Bath,
  Toilet,
  Ruler,
  RefreshCw,
  UserRound,
  Mail,
  Phone,
} from "lucide-react";

import AdminLayout from "../AdminLayout";
import "../Admin.css";
import "./PropertyDetails.css";
import { ADMIN_API, IMAGE_BASE_URL } from "../../config/api";

const API_BASE = ADMIN_API;
const IMAGE_BASE = IMAGE_BASE_URL;

function formatPrice(price, currency = "NGN") {
  if (!price) return "Price not specified";

  const amount = Number(price);

  if (Number.isNaN(amount)) return `${currency} ${price}`;

  return `${currency} ${amount.toLocaleString("en-NG")}`;
}

function formatLabel(value) {
  if (!value) return "Not provided";

  return String(value)
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function getImageUrl(path) {
  if (!path) return "";

  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  return `${IMAGE_BASE}${path.replace(/^\/+/, "")}`;
}

export default function PropertyView() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [admin, setAdmin] = useState(null);
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadDetails() {
      try {
        setLoading(true);
        setError("");

        const sessionResponse = await fetch(`${API_BASE}/admin-session.php`, {
          credentials: "include",
          headers: { Accept: "application/json" },
        });

        const sessionData = await sessionResponse.json();

        if (!sessionResponse.ok || !sessionData.success) {
          navigate("/admin/login", { replace: true });
          return;
        }

        if (cancelled) return;

        setAdmin(sessionData.admin);

        const response = await fetch(
          `${API_BASE}/get-property-details.php?id=${encodeURIComponent(id)}`,
          {
            credentials: "include",
            headers: { Accept: "application/json" },
          },
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to load property details.");
        }

        if (!cancelled) {
          setProperty(data.property);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadDetails();

    return () => {
      cancelled = true;
    };
  }, [id, navigate]);

  if (loading) {
    return (
      <AdminLayout admin={admin}>
        <div className="property-details-loading">
          <RefreshCw size={22} className="property-spin" />
          <p>Loading property details...</p>
        </div>
      </AdminLayout>
    );
  }

  if (error || !property) {
    return (
      <AdminLayout admin={admin}>
        <div className="property-details-page">
          <button
            className="property-back-button"
            onClick={() => navigate("/admin/properties")}
          >
            <ArrowLeft size={17} /> Back to Properties
          </button>

          <div className="property-details-error">
            {error || "Property not found."}
          </div>
        </div>
      </AdminLayout>
    );
  }

  const images = property.images || [];
  const agentName = [property.agent_first_name, property.agent_last_name]
    .filter(Boolean)
    .join(" ");

  const details = [
    ["Property Type", formatLabel(property.property_type)],
    ["Listing Type", formatLabel(property.listing_type)],
    ["Bedrooms", property.bedrooms ?? "Not provided"],
    ["Bathrooms", property.bathrooms ?? "Not provided"],
    ["Toilets", property.toilets ?? "Not provided"],
    [
      "Area",
      property.area
        ? `${property.area} ${property.area_unit || ""}`.trim()
        : "Not provided",
    ],
    ["Country", property.country],
    ["State", property.state],
    ["City", property.city],
    ["Address", property.address],
    ["Date Listed", property.created_at],
  ];

  return (
    <AdminLayout admin={admin}>
      <div className="property-details-page">
        <button
          className="property-back-button"
          onClick={() => navigate("/admin/properties")}
        >
          <ArrowLeft size={17} />
          Back to Properties
        </button>

        <div className="property-details-heading">
          <div>
            <span className="property-details-eyebrow">
              PROPERTY MANAGEMENT
            </span>
            <h1>{property.title || "Untitled Property"}</h1>
            <p>
              <MapPin size={15} />
              {[property.city, property.state, property.country]
                .filter(Boolean)
                .join(", ") || "Location not provided"}
            </p>
          </div>

          <span
            className={`property-details-status ${String(
              property.status || "",
            ).toLowerCase()}`}
          >
            {formatLabel(property.status)}
          </span>
        </div>

        <section className="property-details-card">
          <div className="property-section-heading">
            <h2>Property Images</h2>
            <span>{images.length} images</span>
          </div>

          {images.length > 0 ? (
            <div className="property-image-grid">
              {images.map((image) => (
                <div className="property-image-item" key={image.id}>
                  <img
                    src={getImageUrl(image.image_path)}
                    alt={property.title || "Property"}
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />

                  {Number(image.is_primary) === 1 && (
                    <span className="property-primary-image">
                      Primary Image
                    </span>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="property-no-images">
              No images have been uploaded for this property.
            </p>
          )}
        </section>

        <div className="property-details-columns">
          <section className="property-details-card">
            <div className="property-section-heading">
              <h2>Property Information</h2>
            </div>

            <div className="property-details-price">
              {formatPrice(property.price, property.currency)}
            </div>

            <p className="property-details-description">
              {property.description || "No description provided."}
            </p>

            <div className="property-facilities">
              <div>
                <BedDouble size={19} />
                <span>{property.bedrooms ?? 0} Bedrooms</span>
              </div>
              <div>
                <Bath size={19} />
                <span>{property.bathrooms ?? 0} Bathrooms</span>
              </div>
              <div>
                <Toilet size={19} />
                <span>{property.toilets ?? 0} Toilets</span>
              </div>
              <div>
                <Ruler size={19} />
                <span>
                  {property.area
                    ? `${property.area} ${property.area_unit || ""}`
                    : "Area not specified"}
                </span>
              </div>
            </div>

            <div className="property-information-grid">
              {details.map(([label, value]) => (
                <div className="property-information-item" key={label}>
                  <span>{label}</span>
                  <strong>{value || "Not provided"}</strong>
                </div>
              ))}
            </div>
          </section>

          <section className="property-details-card property-agent-card">
            <div className="property-section-heading">
              <h2>Listing Agent</h2>
            </div>

            <div className="property-agent-avatar">
              <UserRound size={27} />
            </div>

            <h3>{agentName || "Agent information unavailable"}</h3>

            <div className="property-agent-contact">
              <p>
                <Mail size={17} />
                {property.agent_email || "Email not provided"}
              </p>
              <p>
                <Phone size={17} />
                {property.agent_phone || "Phone not provided"}
              </p>
            </div>
          </section>
        </div>
      </div>
    </AdminLayout>
  );
}
