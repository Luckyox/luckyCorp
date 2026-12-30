
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { API_BASE_URL } from "./config/api";
import {
  ArrowLeft,
  MapPin,
  BedDouble,
  Bath,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  Home,
  LoaderCircle,
} from "lucide-react";

const API_BASE = API_BASE_URL;

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200";

function getImageUrl(path) {
  if (!path) return FALLBACK_IMAGE;

  if (path.startsWith("http")) return path;

  return `${API_BASE}/${path.replace(/^\/+/, "")}`;
}

function formatPrice(price, currency = "NGN") {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(Number(price) || 0);
}

export default function PropertyDetails() {
  const { id } = useParams();

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_BASE}/properties/get-properties.php`
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to retrieve property."
          );
        }

        const properties =
          result.properties ||
          result.data?.properties ||
          [];

        const selectedProperty = properties.find(
          (item) => String(item.id) === String(id)
        );

        if (!selectedProperty) {
          throw new Error("Property not found.");
        }

        const images =
          selectedProperty.images?.length > 0
            ? selectedProperty.images.map((image) =>
                getImageUrl(
                  typeof image === "string"
                    ? image
                    : image.image_path
                )
              )
            : [getImageUrl(selectedProperty.main_image)];

        setProperty({
          ...selectedProperty,
          images,
        });
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchProperty();
  }, [id]);

  const changeImage = (direction) => {
    if (!property?.images?.length) return;

    setActiveImage((current) => {
      const total = property.images.length;

      return (current + direction + total) % total;
    });
  };

  if (loading) {
    return (
      <div className="property-details-status">
        <LoaderCircle className="loading-spinner" size={32} />
        <p>Loading property details...</p>
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="property-details-status">
        <h2>{error || "Property not found."}</h2>
        <Link to="/" className="details-back-link">
          <ArrowLeft size={18} /> Back to properties
        </Link>
      </div>
    );
  }

  return (
    <main className="property-details-page">
      <Link to="/" className="details-back-link">
        <ArrowLeft size={18} />
        Back to properties
      </Link>

      <section className="details-gallery">
        <div className="details-main-image">
          <img
            src={property.images[activeImage]}
            alt={property.title}
            onError={(e) => {
              e.currentTarget.src = FALLBACK_IMAGE;
            }}
          />

          {property.images.length > 1 && (
            <>
              <button
                className="details-gallery-arrow details-gallery-prev"
                onClick={() => changeImage(-1)}
                aria-label="Previous image"
              >
                <ChevronLeft />
              </button>

              <button
                className="details-gallery-arrow details-gallery-next"
                onClick={() => changeImage(1)}
                aria-label="Next image"
              >
                <ChevronRight />
              </button>
            </>
          )}
        </div>

        {property.images.length > 1 && (
          <div className="details-thumbnails">
            {property.images.map((image, index) => (
              <button
                key={index}
                className={
                  activeImage === index ? "active" : ""
                }
                onClick={() => setActiveImage(index)}
              >
                <img src={image} alt={`Property ${index + 1}`} />
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="details-information">
        <div className="details-main-content">
          <div className="details-heading">
            <span className="details-listing-type">
              For {property.listing_type}
            </span>

            <h1>{property.title}</h1>

            <p className="details-location">
              <MapPin size={18} />
              {[
                property.address,
                property.city,
                property.state,
                property.country,
              ]
                .filter(Boolean)
                .join(", ")}
            </p>

            <h2 className="details-price">
              {formatPrice(property.price, property.currency)}
              {property.listing_type === "Rent" && (
                <span> / year</span>
              )}
            </h2>
          </div>

          <div className="details-features">
            <div>
              <BedDouble />
              <strong>{property.bedrooms ?? 0}</strong>
              <span>Bedrooms</span>
            </div>

            <div>
              <Bath />
              <strong>{property.bathrooms ?? 0}</strong>
              <span>Bathrooms</span>
            </div>

            <div>
              <Home />
              <strong>{property.toilets ?? 0}</strong>
              <span>Toilets</span>
            </div>

            <div>
              <Maximize2 />
              <strong>{property.area ?? "N/A"}</strong>
              <span>
                {property.area ? property.area_unit || "sqm" : "Area"}
              </span>
            </div>
          </div>

          <div className="details-description">
            <h2>About this property</h2>
            <p>
              {property.description ||
                "No description has been provided for this property yet."}
            </p>
          </div>

          <div className="details-extra">
            <h2>Property information</h2>

            <div>
              <span>Property type</span>
              <strong>{property.property_type || "Not specified"}</strong>
            </div>

            <div>
              <span>Listing type</span>
              <strong>{property.listing_type}</strong>
            </div>

            <div>
              <span>Location</span>
              <strong>
                {[property.city, property.state]
                  .filter(Boolean)
                  .join(", ")}
              </strong>
            </div>

            <div>
              <span>Status</span>
              <strong>{property.status || "Available"}</strong>
            </div>
          </div>
        </div>

        <aside className="details-contact-card">
          <h3>Interested in this property?</h3>
          <p>
            Get in touch with our team to learn more about this
            property.
          </p>

          <button
            className="details-contact-button"
            onClick={() =>
              alert("Property enquiry functionality is coming next.")
            }
          >
            Contact us
          </button>
        </aside>
      </section>
    </main>
  );
}
