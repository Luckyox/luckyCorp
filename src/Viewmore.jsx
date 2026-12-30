import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { API_BASE_URL, IMAGE_BASE_URL } from "./config/api";
import {
  MapPin,
  Phone,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  X,
  ArrowLeft,
  UserRound,
  BedDouble,
  Bath,
  Maximize2,
  Mail,
  MessageCircle,
} from "lucide-react";
import "./viewmore.css";

const API_BASE = API_BASE_URL;

export default function PropertyDetails() {
  const { id } = useParams();

  const [property, setProperty] = useState(null);
  const [activeImage, setActiveImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showFullDescription, setShowFullDescription] = useState(false);

  const getImageUrl = (path) => {
    if (!path) return "";

    if (/^https?:\/\//i.test(path)) {
      return path;
    }

    return `${IMAGE_BASE_URL}${path.replace(/^\/+/, "")}`;
  };

  useEffect(() => {
    const controller = new AbortController();

    const fetchProperty = async () => {
      try {
        setLoading(true);
        setError("");
        setProperty(null);
        setActiveImage(null);
        setShowFullDescription(false);

        const response = await fetch(
          `${API_BASE}/properties/get-property.php?id=${encodeURIComponent(id)}`,
          {
            method: "GET",
            credentials: "include",
            signal: controller.signal,
          },
        );

        const result = await response.json();

        if (!response.ok || result.success === false) {
          throw new Error(
            result.message || "Unable to retrieve this property.",
          );
        }

        const propertyData =
          result?.data?.property ||
          result?.property ||
          result?.data?.data?.property;

        if (!propertyData) {
          throw new Error("Property information was not found.");
        }

        if (String(propertyData.id) !== String(id)) {
          throw new Error("The returned property does not match this listing.");
        }

        const propertyImages = Array.isArray(propertyData.images)
          ? propertyData.images
              .map((image) => {
                const path =
                  typeof image === "string" ? image : image.image_path;

                return path ? getImageUrl(path) : null;
              })
              .filter(Boolean)
          : [];

        setProperty({
          ...propertyData,
          images: propertyImages,
        });
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Property retrieval error:", err);
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    if (id) {
      fetchProperty();
    } else {
      setError("Invalid property ID.");
      setLoading(false);
    }

    return () => controller.abort();
  }, [id]);

  const images = property?.images || [];
  const agent = property?.agent;

  const hasLandValue = (value) =>
    value === true || value === 1 || value === "1";

  const agentName =
    agent?.full_name ||
    [agent?.first_name, agent?.last_name].filter(Boolean).join(" ") ||
    "Property Agent";

  const agentInitials = agentName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  // Convert the agent's phone number to international format for WhatsApp.
  const getWhatsAppNumber = (phone) => {
    if (!phone) return "";

    let number = String(phone).replace(/\D/g, "");

    if (number.startsWith("0")) {
      number = "234" + number.substring(1);
    } else if (number.startsWith("234")) {
      // Already in Nigerian international format.
    }

    return number;
  };

  const whatsappNumber = getWhatsAppNumber(agent?.phone);

  const whatsappLink = whatsappNumber
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
        `Hello ${agentName}, I am interested in your property: ${property?.title}. Please provide more information.`,
      )}`
    : "";

  const formatPrice = (amount) => {
    const currency = property?.currency || "NGN";

    try {
      return new Intl.NumberFormat("en-NG", {
        style: "currency",
        currency,
        maximumFractionDigits: 0,
      }).format(Number(amount));
    } catch {
      return `₦${new Intl.NumberFormat("en-NG").format(Number(amount) || 0)}`;
    }
  };

  const nextImage = () => {
    if (images.length < 2) return;

    setActiveImage((current) => (current + 1) % images.length);
  };

  const previousImage = () => {
    if (images.length < 2) return;

    setActiveImage((current) => (current - 1 + images.length) % images.length);
  };

  if (loading) {
    return (
      <main className="property-details-page">
        <div className="details-container">
          <p>Loading property details...</p>
        </div>
      </main>
    );
  }

  if (error || !property) {
    return (
      <main className="property-details-page">
        <div className="details-container">
          <h2>Property unavailable</h2>
          <p>{error || "This property could not be found."}</p>

          <Link to="/" className="details-back">
            <ArrowLeft size={19} />
            Back to listings
          </Link>
        </div>
      </main>
    );
  }

  const description =
    property.description ||
    "No description has been provided for this property.";

  const descriptionCanExpand = description.length > 220;
  const isLand = String(property.property_type || "").toLowerCase() === "land";

  const hasSurveyPlan = Number(property.survey_plan_available) === 1;

  const isLandFenced = Number(property.land_fenced) === 1;

  const hasAccessRoad = Number(property.land_has_access_road) === 1;

  return (
    <main className="property-details-page">
      {/* HEADER */}
      <header className="details-header">
        <div className="details-header-inner">
          <Link to="/" className="details-back">
            <ArrowLeft size={19} />
            <span>Back to listings</span>
          </Link>

          <Link to="/" className="details-brand">
            Lucky<span>Corp</span>
          </Link>

          {/* AGENT NAME IN TOP RIGHT */}
          <div className="details-agent">
            <div className="details-agent-info">
              <span>Listed by</span>
              <strong>{agentName}</strong>
            </div>

            <div className="details-agent-avatar">
              {agentInitials || <UserRound size={20} />}
            </div>
          </div>
        </div>
      </header>

      <section className="details-container">
        {/* PROPERTY LOCATION */}
        <div className="property-breadcrumb">
          <MapPin size={18} />

          {property.address && (
            <>
              <span>{property.address}</span>
              <span className="breadcrumb-divider">/</span>
            </>
          )}

          <span>{property.city}</span>
          <span className="breadcrumb-divider">/</span>
          <strong>{property.state}</strong>
        </div>

        {/* PROPERTY TITLE */}
        <div className="property-title-section">
          <h1>{property.title}</h1>

          <p>
            {property.property_type} · {property.listing_type}
          </p>
        </div>

        {/* DESCRIPTION WITH SEE MORE / SEE LESS */}
        <section className="property-description-section">
          <h2>Description of Property</h2>

          <p
            className={
              showFullDescription
                ? "property-description-text expanded"
                : "property-description-text collapsed"
            }
          >
            {description}
          </p>

          {descriptionCanExpand && (
            <button
              type="button"
              className="description-toggle"
              onClick={() => setShowFullDescription((previous) => !previous)}
            >
              {showFullDescription ? (
                <>
                  See less <ChevronUp size={17} />
                </>
              ) : (
                <>
                  See more <ChevronDown size={17} />
                </>
              )}
            </button>
          )}
        </section>

        {/* PRICE */}
        <div className="property-price-section">
          <span className="price-label">Price tag</span>
          <h2>{formatPrice(property.price)}</h2>
        </div>

        {/* AGENT CONTACT DETAILS */}
        {agent && (
          <section className="agent-contact-section">
            <div className="agent-contact-heading">
              <div className="agent-contact-avatar">
                {agentInitials || <UserRound size={24} />}
              </div>

              <div>
                <span>PROPERTY AGENT</span>
                <h2>{agentName}</h2>
                <p>Contact this agent for more information.</p>
              </div>
            </div>

            <div className="agent-contact-details">
              {agent.phone && (
                <a href={`tel:${agent.phone}`} className="agent-contact-item">
                  <Phone size={19} />
                  <div>
                    <span>Phone number</span>
                    <strong>{agent.phone}</strong>
                  </div>
                </a>
              )}

              {agent.email && (
                <a
                  href={`mailto:${agent.email}`}
                  className="agent-contact-item"
                >
                  <Mail size={19} />
                  <div>
                    <span>Email address</span>
                    <strong>{agent.email}</strong>
                  </div>
                </a>
              )}
            </div>

            {agent.phone && (
              <div className="agent-contact-actions">
                <a href={`tel:${agent.phone}`} className="agent-call-button">
                  <Phone size={18} />
                  Call Agent
                </a>

                {whatsappLink && (
                  <a
                    href={whatsappLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="agent-whatsapp-button"
                  >
                    <MessageCircle size={19} />
                    Chat on WhatsApp
                  </a>
                )}
              </div>
            )}
          </section>
        )}

        {/* PROPERTY FEATURES */}
        {/* PROPERTY FEATURES */}
        {/* PROPERTY FEATURES */}
        <section className="property-features-section">
          <h2>{isLand ? "Land information" : "Property information"}</h2>

          <div className="property-features-grid">
            {isLand ? (
              <>
                {property.land_plot_count !== null &&
                  property.land_plot_count !== undefined &&
                  property.land_plot_count !== "" && (
                    <div className="property-feature">
                      <span>{property.land_plot_count} Plots</span>
                    </div>
                  )}

                {property.land_dimensions && (
                  <div className="property-feature">
                    <Maximize2 size={20} />
                    <span>{property.land_dimensions}</span>
                  </div>
                )}

                {property.land_title_type && (
                  <div className="property-feature">
                    <span>Title: {property.land_title_type}</span>
                  </div>
                )}

                <div className="property-feature">
                  <span>
                    Survey plan:{" "}
                    {hasLandValue(property.survey_plan_available)
                      ? "Available"
                      : "Not available"}
                  </span>
                </div>

                <div className="property-feature">
                  <span>
                    Fenced: {hasLandValue(property.land_fenced) ? "Yes" : "No"}
                  </span>
                </div>

                <div className="property-feature">
                  <span>
                    Access road:{" "}
                    {hasLandValue(property.land_has_access_road) ? "Yes" : "No"}
                  </span>
                </div>

                {property.land_documentation && (
                  <div className="property-feature">
                    <span>Documentation: {property.land_documentation}</span>
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="property-feature">
                  <BedDouble size={20} />
                  <span>{property.bedrooms} Bedrooms</span>
                </div>

                <div className="property-feature">
                  <Bath size={20} />
                  <span>{property.bathrooms} Bathrooms</span>
                </div>

                <div className="property-feature">
                  <span>{property.toilets} Toilets</span>
                </div>
              </>
            )}

            {property.area !== null && property.area !== undefined && (
              <div className="property-feature">
                <Maximize2 size={20} />
                <span>
                  {property.area} {property.area_unit || "sqm"}
                </span>
              </div>
            )}
          </div>
        </section>

        {/* IMAGE GALLERY */}
        <section className="property-gallery-section">
          <div className="gallery-heading">
            <h2>Property Images</h2>
            <span>
              {images.length} {images.length === 1 ? "photo" : "photos"}
            </span>
          </div>

          {images.length > 0 ? (
            <div className="property-image-grid">
              {images.slice(0, 6).map((image, index) => (
                <button
                  className="property-gallery-image"
                  key={`${property.id}-${index}`}
                  onClick={() => setActiveImage(index)}
                  type="button"
                >
                  <img
                    src={image}
                    alt={`${property.title} - image ${index + 1}`}
                  />

                  {index === 5 && images.length > 6 && (
                    <div className="more-images-overlay">
                      +{images.length - 6}
                    </div>
                  )}
                </button>
              ))}
            </div>
          ) : (
            <p>No images are currently available for this property.</p>
          )}
        </section>

        {/* IMAGE LIGHTBOX */}
        {activeImage !== null && images[activeImage] && (
          <div
            className="property-lightbox"
            onClick={() => setActiveImage(null)}
          >
            <button
              className="lightbox-close"
              onClick={() => setActiveImage(null)}
              aria-label="Close preview"
              type="button"
            >
              <X size={25} />
            </button>

            {images.length > 1 && (
              <button
                className="lightbox-arrow lightbox-prev"
                onClick={(event) => {
                  event.stopPropagation();
                  previousImage();
                }}
                aria-label="Previous image"
                type="button"
              >
                <ChevronLeft size={30} />
              </button>
            )}

            <div className="lightbox-content">
              <img
                src={images[activeImage]}
                alt={`${property.title} preview ${activeImage + 1}`}
                onClick={(event) => event.stopPropagation()}
              />

              <div className="lightbox-counter">
                {activeImage + 1} / {images.length}
              </div>
            </div>

            {images.length > 1 && (
              <button
                className="lightbox-arrow lightbox-next"
                onClick={(event) => {
                  event.stopPropagation();
                  nextImage();
                }}
                aria-label="Next image"
                type="button"
              >
                <ChevronRight size={30} />
              </button>
            )}
          </div>
        )}
      </section>

      {/* FOOTER */}
      <footer className="details-footer">
        <Link to="/" className="details-brand">
          Lucky<span>Corp</span>
        </Link>

        <p>Helping you find a place to call home.</p>
      </footer>
    </main>
  );
}
