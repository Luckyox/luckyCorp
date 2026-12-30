
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Menu,
  X,
  MapPin,
  Phone,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  Search,
  UserRound,
  Plus,
  Upload,
  Pencil,
  Trash2,
  Star,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "./config/api";
import "./Agentfile.css";
import ServiceAreas from "./ServiceAreas.jsx";

const NIGERIAN_STATES = [
  "Abia State",
  "Adamawa State",
  "Akwa Ibom State",
  "Anambra State",
  "Bauchi State",
  "Bayelsa State",
  "Benue State",
  "Borno State",
  "Cross River State",
  "Delta State",
  "Ebonyi State",
  "Edo State",
  "Ekiti State",
  "Enugu State",
  "Gombe State",
  "Imo State",
  "Jigawa State",
  "Kaduna State",
  "Kano State",
  "Katsina State",
  "Kebbi State",
  "Kogi State",
  "Kwara State",
  "Lagos State",
  "Nasarawa State",
  "Niger State",
  "Ogun State",
  "Ondo State",
  "Osun State",
  "Oyo State",
  "Plateau State",
  "Rivers State",
  "Sokoto State",
  "Taraba State",
  "Yobe State",
  "Zamfara State",
  "Federal Capital Territory (FCT)",
];

const API_BASE = API_BASE_URL;
const MY_PROPERTIES_API = `${API_BASE}/properties/get-my-properties.php`;
const MY_COVERAGE_API = `${API_BASE}/locations/get-coverage.php`;
const CREATE_PROPERTY_API = `${API_BASE}/properties/create-property.php`;
const UPDATE_PROPERTY_API = `${API_BASE}/properties/update-property.php`;
const DELETE_PROPERTY_API = `${API_BASE}/properties/delete-property.php`;
const MANAGE_PROPERTY_IMAGES_API = `${API_BASE}/properties/manage-property-images.php`;
const UPDATE_AGENT_PROFILE_API = `${API_BASE}/agents/update-profile.php`;
const GET_AGENT_PROFILE_API = `${API_BASE}/agents/get-agent.php`;

const readApiResponse = async (response) => {
  const responseText = await response.text();

  let result;

  try {
    result = JSON.parse(responseText);
  } catch {
    throw new Error(
      `The server returned an invalid response (HTTP ${response.status}). Check your PHP error log.`,
    );
  }

  if (!response.ok || result.success === false) {
    throw new Error(
      result.message || `Server request failed (HTTP ${response.status}).`,
    );
  }

  return result;
};

const getResponseData = (result) => result?.data || result || {};

const formatPrice = (price, currency = "NGN") => {
  const amount = Number(price || 0);

  if (currency === "NGN") {
    return "₦" + new Intl.NumberFormat("en-NG").format(amount);
  }

  return `${currency} ${new Intl.NumberFormat("en-NG").format(amount)}`;
};

const getImageUrl = (path) => {
  if (!path) return "";

  if (/^https?:\/\//i.test(path)) {
    return path;
  }

  return `${API_BASE}/${String(path).replace(/^\/+/, "")}`;
};

const getWhatsAppPhone = (phone) => {
  let number = String(phone || "").replace(/\D/g, "");

  if (number.startsWith("0")) {
    number = "234" + number.substring(1);
  }

  return number;
};

// --------------------------------------------------
// PROPERTY CARD
// --------------------------------------------------

function PropertyCard({ property, phone, onEdit, onDelete, deleting }) {
  const [imageIndex, setImageIndex] = useState(0);

  const images = useMemo(() => {
    if (Array.isArray(property.images) && property.images.length > 0) {
      return property.images
        .map((image) => getImageUrl(image.image_path))
        .filter(Boolean);
    }

    return property.main_image ? [getImageUrl(property.main_image)] : [];
  }, [property.images, property.main_image]);

  useEffect(() => {
    setImageIndex(0);
  }, [property.id, images.length]);

  const nextImage = () => {
    if (images.length > 1) {
      setImageIndex((previous) => (previous + 1) % images.length);
    }
  };

  const previousImage = () => {
    if (images.length > 1) {
      setImageIndex(
        (previous) => (previous - 1 + images.length) % images.length,
      );
    }
  };

  const whatsappPhone = getWhatsAppPhone(phone);
  const listingStatus = property.status || "Available";
  const statusClass = listingStatus.toLowerCase();

  const listingPeriod =
    property.listing_type === "Rent" ? "per year" : "for sale";

  return (
    <article className="agent-property-card">
      <div className="agent-property-image">
        <Link to={`/property/${property.id}`} className="image-link">
          {images.length > 0 ? (
            <img
              src={images[imageIndex]}
              alt={property.title || "Property"}
              onError={(event) => {
                event.currentTarget.style.display = "none";
              }}
            />
          ) : (
            <div className="agent-no-image">
              <MapPin size={28} />
              <span>No property image</span>
            </div>
          )}
        </Link>

        <span className={`listing-badge listing-badge-${statusClass}`}>
          {listingStatus.toUpperCase()}
        </span>

        {images.length > 1 && (
          <>
            <button
              className="image-arrow image-arrow-left"
              onClick={previousImage}
              aria-label="Previous image"
              type="button"
            >
              <ChevronLeft size={20} />
            </button>

            <button
              className="image-arrow image-arrow-right"
              onClick={nextImage}
              aria-label="Next image"
              type="button"
            >
              <ChevronRight size={20} />
            </button>

            <div className="image-indicators">
              {images.map((_, index) => (
                <button
                  key={index}
                  type="button"
                  className={
                    index === imageIndex ? "indicator active" : "indicator"
                  }
                  onClick={() => setImageIndex(index)}
                  aria-label={`Show image ${index + 1}`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      <div className="agent-property-body">
        <div className="property-topline">
          <span className="property-location">
            <MapPin size={14} />
            {[property.city, property.state].filter(Boolean).join(", ")}
          </span>

          <Link to={`/property/${property.id}`} className="view-more-link">
            View more <ArrowUpRight size={15} />
          </Link>
        </div>

        <h3>{property.title}</h3>

        <div className="property-description">
          {property.description || "Contact the agent for more information."}
        </div>

        {listingStatus === "Pending" && (
          <div className="agent-listing-notice agent-listing-pending">
            Your property has been submitted and is awaiting admin approval.
          </div>
        )}

        {listingStatus === "Rejected" && (
          <div className="agent-listing-notice agent-listing-rejected">
            <strong>Listing rejected</strong>
            <p>
              {property.rejection_reason ||
                "No rejection reason was provided. Please contact support."}
            </p>
          </div>
        )}

        <div className="property-card-footer">
          <div className="price-block">
            <strong>{formatPrice(property.price, property.currency)}</strong>
            <span>{listingPeriod}</span>
          </div>

          <div className="property-contact">
            {phone && (
              <>
                <a
                  href={`tel:${phone}`}
                  aria-label="Call agent"
                  className="contact-icon call-icon"
                >
                  <Phone size={16} />
                </a>

                {whatsappPhone && (
                  <a
                    href={`https://wa.me/${whatsappPhone}`}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="WhatsApp agent"
                    className="contact-icon whatsapp-icon"
                  >
                    W
                  </a>
                )}
              </>
            )}
          </div>
        </div>

        <div className="agent-property-actions">
          <button
            type="button"
            className="agent-add-property-button"
            onClick={() => onEdit(property)}
            disabled={deleting}
          >
            <Pencil size={16} />
            Edit Property
          </button>

          <button
            type="button"
            className="agent-delete-property-button"
            onClick={() => onDelete(property)}
            disabled={deleting}
          >
            <Trash2 size={16} />
            {deleting ? "Deleting..." : "Delete Property"}
          </button>
        </div>
      </div>
    </article>
  );
}

// --------------------------------------------------
// ADD / EDIT PROPERTY FORM
// --------------------------------------------------

function PropertyForm({ onClose, onSaved, property = null }) {
  const isEditing = Boolean(property);

  const [form, setForm] = useState({
    title: property?.title || "",
    description: property?.description || "",
    property_type: property?.property_type || "",
    listing_type:
      String(property?.property_type || "").toLowerCase() === "land"
        ? "Sale"
        : property?.listing_type || "Rent",
    price: property?.price ?? "",
    currency: property?.currency || "NGN",
    country: property?.country || "Nigeria",
    state: property?.state || "",
    city: property?.city || "",
    address: property?.address || "",
    bedrooms: property?.bedrooms ?? "0",
    bathrooms: property?.bathrooms ?? "0",
    toilets: property?.toilets ?? "0",
    area: property?.area ?? "",
    area_unit: property?.area_unit || "sqm",

    land_plot_count: property?.land_plot_count ?? "",
    land_dimensions: property?.land_dimensions || "",
    land_title_type: property?.land_title_type || "",
    land_documentation: property?.land_documentation || "",
    survey_plan_available: String(property?.survey_plan_available ?? 0),
    land_fenced: String(property?.land_fenced ?? 0),
    land_has_access_road: String(property?.land_has_access_road ?? 0),
  });

  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [existingImages, setExistingImages] = useState(() => {
    if (property?.images?.length) {
      return property.images;
    }

    return property?.main_image
      ? [{ image_path: property.main_image, is_primary: true }]
      : [];
  });

  const [imageActionLoading, setImageActionLoading] = useState(null);

  const previewUrls = useMemo(
    () => images.map((image) => URL.createObjectURL(image)),
    [images],
  );

  useEffect(() => {
    return () => {
      previewUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [previewUrls]);

  const updateField = (event) => {
    const { name, value, type, checked } = event.target;

    const fieldValue = type === "checkbox" ? (checked ? "1" : "0") : value;

    setForm((previous) => {
      const updated = {
        ...previous,
        [name]: fieldValue,
      };

      if (name === "property_type") {
        if (value.toLowerCase() === "land") {
          updated.listing_type = "Sale";
          updated.bedrooms = "0";
          updated.bathrooms = "0";
          updated.toilets = "0";
        }
      }

      if (
        name === "listing_type" &&
        updated.property_type.toLowerCase() === "land"
      ) {
        updated.listing_type = "Sale";
      }

      return updated;
    });
  };

  const handleImages = (event) => {
    const selected = Array.from(event.target.files || []);

    if (selected.length > 8) {
      setError("You can upload a maximum of 8 new images.");
      event.target.value = "";
      return;
    }

    const invalidFile = selected.find(
      (file) => !["image/jpeg", "image/png", "image/webp"].includes(file.type),
    );

    if (invalidFile) {
      setError("Only JPG, PNG and WEBP images are allowed.");
      event.target.value = "";
      return;
    }

    const oversizedFile = selected.find((file) => file.size > 5 * 1024 * 1024);

    if (oversizedFile) {
      setError("Each image must be 5MB or smaller.");
      event.target.value = "";
      return;
    }

    setError("");
    setImages(selected);
  };

  // --------------------------------------------------
  // DELETE EXISTING PHOTO / SET MAIN PHOTO
  // --------------------------------------------------

  const manageExistingImage = async (image, action) => {
    if (!property?.id || !image?.id) {
      setError("This photo cannot be managed because its image ID is missing.");
      return;
    }

    if (action === "delete") {
      if (existingImages.length <= 1) {
        setError("You cannot delete the last photo. Add another photo first.");
        return;
      }

      const confirmed = window.confirm(
        "Are you sure you want to permanently delete this photo?",
      );

      if (!confirmed) return;
    }

    try {
      setError("");
      setImageActionLoading(`${action}-${image.id}`);

      const formData = new FormData();

      formData.append("property_id", property.id);
      formData.append("image_id", image.id);
      formData.append("action", action);

      const response = await fetch(MANAGE_PROPERTY_IMAGES_API, {
        method: "POST",
        credentials: "include",
        headers: {
          Accept: "application/json",
        },
        body: formData,
      });

      const result = await readApiResponse(response);
      const data = getResponseData(result);

      if (Array.isArray(data.images)) {
        setExistingImages(data.images);
      } else {
        if (action === "delete") {
          setExistingImages((previous) =>
            previous.filter((item) => String(item.id) !== String(image.id)),
          );
        }

        if (action === "set_primary") {
          setExistingImages((previous) =>
            previous.map((item) => ({
              ...item,
              is_primary: String(item.id) === String(image.id) ? 1 : 0,
            })),
          );
        }
      }

      await onSaved();
    } catch (err) {
      setError(err.message || "Unable to update this photo.");
    } finally {
      setImageActionLoading(null);
    }
  };

  // --------------------------------------------------
  // SAVE PROPERTY
  // --------------------------------------------------

  const submitProperty = async (event) => {
    event.preventDefault();
    setError("");

    if (!isEditing && images.length === 0) {
      setError("Please select at least one property image.");
      return;
    }

    if (!form.title.trim()) {
      setError("Please enter the property title.");
      return;
    }

    if (!form.price || Number(form.price) <= 0) {
      setError("Please enter a valid property price.");
      return;
    }

    const formData = new FormData();

    Object.entries(form).forEach(([key, value]) => {
      formData.append(key, value ?? "");
    });

    if (isEditing) {
      formData.append("property_id", property.id);
    }

    images.forEach((image) => {
      formData.append("images[]", image);
    });

    try {
      setLoading(true);

      const response = await fetch(
        isEditing ? UPDATE_PROPERTY_API : CREATE_PROPERTY_API,
        {
          method: "POST",
          credentials: "include",
          body: formData,
        },
      );

      await readApiResponse(response);

      await onSaved();
      onClose();
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="agent-form-overlay">
      <section className="agent-property-form">
        <div className="agent-form-heading">
          <div>
            <span className="listings-eyebrow">
              {isEditing ? "UPDATE LISTING" : "NEW LISTING"}
            </span>

            <h2>{isEditing ? "Edit Property" : "Add a Property"}</h2>

            <p>
              {isEditing
                ? "Update your property details and manage its photos."
                : "Enter the property details and upload its photos."}
            </p>
          </div>

          <button
            type="button"
            className="agent-form-close"
            onClick={onClose}
            aria-label="Close form"
            disabled={loading || Boolean(imageActionLoading)}
          >
            <X size={22} />
          </button>
        </div>

        <form onSubmit={submitProperty}>
          <div className="agent-form-grid">
            <label className="agent-form-field full-width">
              Property title *
              <input
                name="title"
                value={form.title}
                onChange={updateField}
                placeholder="e.g. Modern 3-bedroom apartment"
                required
              />
            </label>

            <label className="agent-form-field full-width">
              Description
              <textarea
                name="description"
                value={form.description}
                onChange={updateField}
                placeholder="Describe the property..."
                rows="4"
              />
            </label>

            <label className="agent-form-field">
              Property type *
              <select
                name="property_type"
                value={form.property_type}
                onChange={updateField}
                required
              >
                <option value="">Select property type</option>
                <option value="Apartment">Apartment</option>
                <option value="Flat">Flat</option>
                <option value="Duplex">Duplex</option>
                <option value="House">House</option>
                <option value="Bungalow">Bungalow</option>
                <option value="Land">Land</option>
                <option value="Self Contained">Self Contained</option>
                <option value="Commercial">Commercial</option>
                <option value="Other">Other</option>
              </select>
            </label>

            {form.property_type.toLowerCase() === "land" && (
              <>
                <div className="agent-form-field full-width">
                  <h3>Land Information</h3>
                  <p>Provide the details of the land being listed.</p>
                </div>

                <label className="agent-form-field">
                  Number of plots
                  <input
                    type="number"
                    name="land_plot_count"
                    min="1"
                    value={form.land_plot_count}
                    onChange={updateField}
                    placeholder="e.g. 2"
                  />
                </label>

                <label className="agent-form-field">
                  Land dimensions
                  <input
                    type="text"
                    name="land_dimensions"
                    value={form.land_dimensions}
                    onChange={updateField}
                    placeholder="e.g. 100ft x 100ft"
                  />
                </label>

                <label className="agent-form-field">
                  Land title type
                  <select
                    name="land_title_type"
                    value={form.land_title_type}
                    onChange={updateField}
                  >
                    <option value="">Select title type</option>
                    <option value="Certificate of Occupancy">
                      Certificate of Occupancy (C of O)
                    </option>
                    <option value="Governor's Consent">
                      Governor's Consent
                    </option>
                    <option value="Deed of Assignment">
                      Deed of Assignment
                    </option>
                    <option value="Registered Survey">Registered Survey</option>
                    <option value="Excision">Excision</option>
                    <option value="Gazette">Gazette</option>
                    <option value="Other">Other</option>
                  </select>
                </label>

                <label className="agent-form-field full-width">
                  Land documentation details
                  <textarea
                    name="land_documentation"
                    value={form.land_documentation}
                    onChange={updateField}
                    placeholder="Describe available land documents..."
                    rows="3"
                  />
                </label>

                <div className="agent-form-field full-width">
                  <strong>Land Features</strong>

                  <label>
                    <input
                      type="checkbox"
                      name="survey_plan_available"
                      checked={form.survey_plan_available === "1"}
                      onChange={updateField}
                    />
                    Survey plan available
                  </label>

                  <label>
                    <input
                      type="checkbox"
                      name="land_fenced"
                      checked={form.land_fenced === "1"}
                      onChange={updateField}
                    />
                    Land is fenced
                  </label>

                  <label>
                    <input
                      type="checkbox"
                      name="land_has_access_road"
                      checked={form.land_has_access_road === "1"}
                      onChange={updateField}
                    />
                    Has access road
                  </label>
                </div>
              </>
            )}

            <label className="agent-form-field">
              Listing type *
              <select
                name="listing_type"
                value={form.listing_type}
                onChange={updateField}
                required
              >
                <option value="Rent">For Rent</option>
                <option value="Sale">For Sale</option>
              </select>
            </label>

            <label className="agent-form-field">
              Price (₦) *
              <input
                type="number"
                name="price"
                min="1"
                value={form.price}
                onChange={updateField}
                placeholder="e.g. 1200000"
                required
              />
            </label>

            <label className="agent-form-field">
              State *
              <select
                name="state"
                value={form.state}
                onChange={updateField}
                required
              >
                <option value="">Select state</option>

                {NIGERIAN_STATES.map((state) => (
                  <option key={state} value={state}>
                    {state}
                  </option>
                ))}
              </select>
            </label>

            <label className="agent-form-field">
              City / Town *
              <input
                name="city"
                value={form.city}
                onChange={updateField}
                placeholder="e.g. Owerri"
                required
              />
            </label>

            <label className="agent-form-field full-width">
              Street address
              <input
                name="address"
                value={form.address}
                onChange={updateField}
                placeholder="Enter property address"
              />
            </label>

            {/* HIDE ROOM COUNTS FOR LAND */}

            {form.property_type.toLowerCase() !== "land" && (
              <>
                <label className="agent-form-field">
                  Bedrooms
                  <input
                    type="number"
                    name="bedrooms"
                    min="0"
                    value={form.bedrooms}
                    onChange={updateField}
                  />
                </label>

                <label className="agent-form-field">
                  Bathrooms
                  <input
                    type="number"
                    name="bathrooms"
                    min="0"
                    value={form.bathrooms}
                    onChange={updateField}
                  />
                </label>

                <label className="agent-form-field">
                  Toilets
                  <input
                    type="number"
                    name="toilets"
                    min="0"
                    value={form.toilets}
                    onChange={updateField}
                  />
                </label>
              </>
            )}

            {/* AREA AND AREA UNIT REMAIN VISIBLE FOR ALL PROPERTY TYPES */}

            <label className="agent-form-field">
              Property area
              <input
                type="number"
                name="area"
                min="0"
                step="0.01"
                value={form.area}
                onChange={updateField}
                placeholder="e.g. 120"
              />
            </label>

            <label className="agent-form-field">
              Area unit
              <select
                name="area_unit"
                value={form.area_unit}
                onChange={updateField}
              >
                <option value="sqm">Square metres (sqm)</option>
                <option value="sqft">Square feet (sqft)</option>
                <option value="acres">Acres</option>
                <option value="plots">Plots</option>
              </select>
            </label>

            {/* EXISTING PROPERTY PHOTOS WITH MANAGEMENT BUTTONS */}

            {isEditing && (
              <div className="agent-form-field full-width">
                <label>Current property photos</label>

                {existingImages.length > 0 ? (
                  <div className="agent-selected-images">
                    {existingImages.map((image, index) => {
                      const isMain =
                        Number(image.is_primary) === 1 ||
                        image.is_primary === true;

                      const isDeleting =
                        imageActionLoading === `delete-${image.id}`;

                      const isSettingMain =
                        imageActionLoading === `set_primary-${image.id}`;

                      return (
                        <div
                          className="agent-selected-image agent-existing-photo"
                          key={image.id || image.image_path || index}
                        >
                          <img
                            src={getImageUrl(image.image_path)}
                            alt={`Property photo ${index + 1}`}
                          />

                          <span className="agent-photo-status">
                            {isMain ? (
                              <>
                                <Star size={14} fill="currentColor" />
                                Main photo
                              </>
                            ) : (
                              `Photo ${index + 1}`
                            )}
                          </span>

                          <div className="agent-photo-actions">
                            {isMain ? (
                              <button
                                type="button"
                                className="agent-photo-main-button"
                                disabled
                              >
                                <Star size={14} fill="currentColor" />
                                Main Photo
                              </button>
                            ) : (
                              <button
                                type="button"
                                className="agent-photo-set-main-button"
                                onClick={() =>
                                  manageExistingImage(image, "set_primary")
                                }
                                disabled={Boolean(imageActionLoading)}
                              >
                                <Star size={14} />
                                {isSettingMain ? "Setting..." : "Set as Main"}
                              </button>
                            )}

                            <button
                              type="button"
                              className="agent-photo-delete-button"
                              onClick={() =>
                                manageExistingImage(image, "delete")
                              }
                              disabled={
                                existingImages.length <= 1 ||
                                Boolean(imageActionLoading)
                              }
                              title={
                                existingImages.length <= 1
                                  ? "A property must have at least one photo."
                                  : "Delete this photo"
                              }
                            >
                              <Trash2 size={14} />
                              {isDeleting ? "Deleting..." : "Delete Photo"}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p>No existing photos found.</p>
                )}
              </div>
            )}

            {/* UPLOAD NEW PHOTOS */}

            <div className="agent-form-field full-width">
              <label htmlFor="property-images">
                {isEditing
                  ? "Add more property photos (optional)"
                  : "Property photos *"}
              </label>

              <div className="agent-upload-box">
                <Upload size={25} />

                <strong>Select property photos</strong>

                <span>JPG, PNG or WEBP · Maximum 8 images · 5MB each</span>

                <input
                  id="property-images"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={handleImages}
                />
              </div>

              {previewUrls.length > 0 && (
                <div className="agent-selected-images">
                  {previewUrls.map((url, index) => (
                    <div className="agent-selected-image" key={url}>
                      <img src={url} alt={`New property photo ${index + 1}`} />

                      <span>New photo {index + 1}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {error && <p className="agent-form-error">{error}</p>}

          <div className="agent-form-actions">
            <button
              type="button"
              className="agent-cancel-button"
              onClick={onClose}
              disabled={loading || Boolean(imageActionLoading)}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="agent-submit-button"
              disabled={loading || Boolean(imageActionLoading)}
            >
              {loading
                ? isEditing
                  ? "Saving changes..."
                  : "Publishing..."
                : isEditing
                  ? "Save Changes"
                  : "Publish Property"}

              {!loading && <ArrowUpRight size={17} />}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

// --------------------------------------------------
// AGENT DASHBOARD
// --------------------------------------------------

export default function AgentDashboard() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const [selectedArea, setSelectedArea] = useState("");
  const [search, setSearch] = useState("");

  const [agent, setAgent] = useState(null);
  const [profileBio, setProfileBio] = useState("");
  const [profileImageFile, setProfileImageFile] = useState(null);
  const [profileImagePreview, setProfileImagePreview] = useState("");
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");
  const [properties, setProperties] = useState([]);
  const [coverageAreas, setCoverageAreas] = useState([]);
  const [coverageLoading, setCoverageLoading] = useState(true);
  const [coverageError, setCoverageError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingProperty, setEditingProperty] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [deletingPropertyId, setDeletingPropertyId] = useState(null);
  const [deleteError, setDeleteError] = useState("");

  const loadMyProperties = useCallback(async () => {
    try {
      setError("");

      const response = await fetch(MY_PROPERTIES_API, {
        method: "GET",
        credentials: "include",
        headers: {
          Accept: "application/json",
        },
      });

      const result = await readApiResponse(response);
      const data = getResponseData(result);

      const currentAgent = data.agent || null;

      setAgent(currentAgent);
      setProperties(Array.isArray(data.properties) ? data.properties : []);

      if (currentAgent?.id) {
        try {
          const profileResponse = await fetch(
            `${GET_AGENT_PROFILE_API}?id=${encodeURIComponent(currentAgent.id)}`,
            {
              method: "GET",
              headers: {
                Accept: "application/json",
              },
            },
          );

          const profileResult = await readApiResponse(profileResponse);
          const profileData = getResponseData(profileResult);
          const savedProfile = profileData.agent || {};

          setAgent((previous) => ({
            ...previous,
            ...savedProfile,
          }));

          setProfileBio(savedProfile.bio || "");
          setProfileImagePreview(
            savedProfile.profile_image
              ? getImageUrl(savedProfile.profile_image)
              : "",
          );
        } catch (profileErr) {
          console.error("Unable to load professional profile:", profileErr);
        }
      }
    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadMyCoverage = useCallback(async () => {
    try {
      setCoverageError("");

      const response = await fetch(MY_COVERAGE_API, {
        method: "GET",
        credentials: "include",
        headers: {
          Accept: "application/json",
        },
      });

      const result = await readApiResponse(response);
      const data = getResponseData(result);

      setCoverageAreas(Array.isArray(data.areas) ? data.areas : []);
    } catch (err) {
      setCoverageError(err.message || "Unable to load your service locations.");
    } finally {
      setCoverageLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const verifyAgentSession = async () => {
      try {
        const response = await fetch(`${API_BASE}/auth/get-session.php`, {
          method: "GET",
          credentials: "include",
          headers: {
            Accept: "application/json",
          },
        });

        const data = await response.json();

        if (!response.ok || !data.success || !data.logged_in) {
          if (active) {
            navigate("/signin", { replace: true });
          }
          return;
        }

        if (String(data.user?.account_type || "").toLowerCase() !== "agent") {
          if (active) {
            navigate("/", { replace: true });
          }
          return;
        }

        if (active) {
          await Promise.all([loadMyProperties(), loadMyCoverage()]);
        }
      } catch (err) {
        if (active) {
          setError("Unable to verify your session. Please sign in again.");
          setLoading(false);
          navigate("/signin", { replace: true });
        }
      }
    };

    verifyAgentSession();

    return () => {
      active = false;
    };
  }, [navigate, loadMyProperties, loadMyCoverage]);

  const areas = useMemo(() => {
    return [
      ...new Set(properties.map((property) => property.city).filter(Boolean)),
    ];
  }, [properties]);

  const coverageByState = useMemo(() => {
    const stateGroups = new Map();

    coverageAreas.forEach((area) => {
      const stateKey = String(area.state_id);
      const lgaKey = String(area.lga_id);

      if (!stateGroups.has(stateKey)) {
        stateGroups.set(stateKey, {
          state_id: area.state_id,
          state_name: area.state_name,
          lgas: new Map(),
        });
      }

      const state = stateGroups.get(stateKey);

      if (!state.lgas.has(lgaKey)) {
        state.lgas.set(lgaKey, {
          lga_id: area.lga_id,
          lga_name: area.lga_name,
          communities: [],
        });
      }

      state.lgas.get(lgaKey).communities.push({
        id: area.area_id,
        name: area.area_name,
      });
    });

    return Array.from(stateGroups.values()).map((state) => ({
      ...state,
      lgas: Array.from(state.lgas.values()),
    }));
  }, [coverageAreas]);

  const filteredProperties = useMemo(() => {
    return properties.filter((property) => {
      const matchesArea = !selectedArea || property.city === selectedArea;

      const searchableText = [
        property.title,
        property.city,
        property.state,
        property.property_type,
        property.description,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !search || searchableText.includes(search.toLowerCase());

      return matchesArea && matchesSearch;
    });
  }, [properties, selectedArea, search]);

  const fullName = agent
    ? `${agent.first_name || ""} ${agent.last_name || ""}`.trim()
    : "";

  const whatsappPhone = getWhatsAppPhone(agent?.phone);

  const handleProfileImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setProfileError("Only JPG, PNG and WEBP images are allowed.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setProfileError("Your profile picture must be 5MB or smaller.");
      event.target.value = "";
      return;
    }

    setProfileError("");
    setProfileMessage("");
    setProfileImageFile(file);
    setProfileImagePreview(URL.createObjectURL(file));
  };

  const saveProfessionalProfile = async (event) => {
    event.preventDefault();

    if (profileBio.length > 2000) {
      setProfileError("Your bio cannot exceed 2,000 characters.");
      return;
    }

    try {
      setProfileSaving(true);
      setProfileError("");
      setProfileMessage("");

      const formData = new FormData();

      formData.append("bio", profileBio);

      if (profileImageFile) {
        formData.append("profile_image", profileImageFile);
      }

      const response = await fetch(UPDATE_AGENT_PROFILE_API, {
        method: "POST",
        credentials: "include",
        headers: {
          Accept: "application/json",
        },
        body: formData,
      });

      const result = await readApiResponse(response);
      const data = getResponseData(result);

      const savedImage = data.profile_image || agent?.profile_image || "";

      setAgent((previous) => ({
        ...previous,
        bio: data.bio ?? profileBio,
        profile_image: savedImage,
      }));

      setProfileBio(data.bio ?? profileBio);

      setProfileImagePreview(savedImage ? getImageUrl(savedImage) : "");

      setProfileImageFile(null);
      setProfileMessage(
        "Your professional profile has been updated successfully.",
      );
    } catch (err) {
      setProfileError(
        err.message || "Unable to update your professional profile.",
      );
    } finally {
      setProfileSaving(false);
    }
  };

  const openAddForm = () => {
    setEditingProperty(null);
    setShowForm(true);
  };

  const openEditForm = (property) => {
    setEditingProperty(property);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingProperty(null);
  };

  const handleDeleteProperty = async (property) => {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete "${property.title}"? This action cannot be undone.`,
    );

    if (!confirmed) return;

    try {
      setDeletingPropertyId(property.id);
      setDeleteError("");

      const formData = new FormData();
      formData.append("property_id", property.id);

      const response = await fetch(DELETE_PROPERTY_API, {
        method: "POST",
        credentials: "include",
        headers: {
          Accept: "application/json",
        },
        body: formData,
      });

      await readApiResponse(response);

      await loadMyProperties();
    } catch (err) {
      setDeleteError(err.message || "Unable to delete property.");
    } finally {
      setDeletingPropertyId(null);
    }
  };

  return (
    <main className="agent-dashboard">
      {/* HEADER */}

      <header className="agent-header">
        <div className="agent-header-inner">
          <button
            className="agent-menu-button"
            onClick={() => setMenuOpen((previous) => !previous)}
            aria-label="Toggle menu"
            type="button"
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          <Link to="/" className="agent-brand">
            Lucky<span>Corp</span>
          </Link>

          <div className="agent-user">
            <div className="agent-user-info">
              <span className="agent-user-label">Agent</span>
              <strong>{fullName || "My Dashboard"}</strong>
            </div>

            <button
              className="agent-avatar"
              aria-label="Agent profile"
              type="button"
              onClick={() =>
                document
                  .getElementById("professional-profile")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
            >
              {profileImagePreview ? (
                <img src={profileImagePreview} alt={fullName || "Agent"} />
              ) : (
                <UserRound size={21} />
              )}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav className="agent-dropdown">
            <a href="#agent-info" onClick={() => setMenuOpen(false)}>
              Agent information
            </a>

            <a href="#professional-profile" onClick={() => setMenuOpen(false)}>
              My professional profile
            </a>

            <a href="#properties" onClick={() => setMenuOpen(false)}>
              My properties
            </a>

            <a href="#service-areas" onClick={() => setMenuOpen(false)}>
              Service areas
            </a>

            <a href="#contact" onClick={() => setMenuOpen(false)}>
              Contact
            </a>
          </nav>
        )}
      </header>

      {/* AGENT INFORMATION */}

      <section className="agent-information" id="agent-info">
        <div className="location-search">
          <div className="location-search-input">
            <Search size={17} />

            <input
              type="text"
              placeholder="Search location or property"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <button
            className="search-location-button"
            onClick={() =>
              document
                .getElementById("properties")
                ?.scrollIntoView({ behavior: "smooth" })
            }
            type="button"
          >
            Search Location
            <Search size={16} />
          </button>
        </div>
      </section>

      {/* PROFESSIONAL PROFILE */}

      <section className="agent-professional-profile" id="professional-profile">
        <div className="agent-professional-heading">
          <div>
            <span className="listings-eyebrow">YOUR PROFESSIONAL IDENTITY</span>

            <h2>My Professional Profile</h2>

            <p>
              Introduce yourself to potential clients and make your agent
              profile more personal.
            </p>
          </div>
        </div>

        <form
          className="agent-professional-form"
          onSubmit={saveProfessionalProfile}
        >
          {/* PROFILE PICTURE */}

          <div className="agent-profile-picture-editor">
            <div className="agent-profile-picture-preview">
              {profileImagePreview ? (
                <img
                  src={profileImagePreview}
                  alt="Your profile"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <UserRound size={42} />
              )}
            </div>

            <div className="agent-profile-picture-details">
              <strong>Profile picture</strong>

              <p>Upload a clear picture so clients can recognise you.</p>

              <label
                htmlFor="agent-profile-image"
                className="agent-profile-upload-button"
              >
                <Upload size={16} />
                Choose picture
              </label>

              <input
                id="agent-profile-image"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleProfileImageChange}
                hidden
              />

              <span className="agent-profile-upload-hint">
                JPG, PNG or WEBP · Maximum 5MB
              </span>
            </div>
          </div>

          {/* PROFESSIONAL BIO */}

          <div className="agent-profile-bio-field">
            <label htmlFor="agent-professional-bio">Professional bio</label>

            <p>
              Tell clients about your real estate experience, expertise, and
              the services you provide.
            </p>

            <textarea
              id="agent-professional-bio"
              value={profileBio}
              onChange={(event) => {
                setProfileBio(event.target.value);
                setProfileError("");
                setProfileMessage("");
              }}
              placeholder="Write a short introduction about yourself..."
              rows={6}
              maxLength={2000}
            />

            <span className="agent-profile-character-count">
              {profileBio.length}/2000 characters
            </span>
          </div>

          {/* FEEDBACK */}

          {profileError && (
            <p className="agent-profile-feedback error">{profileError}</p>
          )}

          {profileMessage && (
            <p className="agent-profile-feedback success">{profileMessage}</p>
          )}

          {/* SAVE BUTTON */}

          <div className="agent-profile-save-row">
            <button
              type="submit"
              className="agent-profile-save-button"
              disabled={profileSaving}
            >
              {profileSaving
                ? "Saving profile..."
                : "Save Professional Profile"}

              {!profileSaving && <ArrowUpRight size={17} />}
            </button>
          </div>
        </form>
      </section>

      {/* AGENT SERVICE AREAS */}

      <ServiceAreas />

      {/* PROPERTY LISTINGS */}

      <section className="agent-listings" id="properties">
        <div className="agent-listings-heading">
          <div>
            <span className="listings-eyebrow">AGENT LISTINGS</span>

            <h2>My Properties ({filteredProperties.length})</h2>
          </div>

          <button
            className="agent-add-property-button"
            type="button"
            onClick={openAddForm}
          >
            <Plus size={18} />
            Add Property
          </button>
        </div>

        {selectedArea && (
          <button
            className="clear-area"
            onClick={() => setSelectedArea("")}
            type="button"
          >
            Clear area filter
          </button>
        )}

        {deleteError && <p className="agent-form-error">{deleteError}</p>}

        {loading ? (
          <div className="agent-empty">
            <p>Loading your properties...</p>
          </div>
        ) : error ? (
          <div className="agent-empty">
            <h3>Unable to load dashboard</h3>
            <p>{error}</p>

            <button
              type="button"
              onClick={() => {
                setLoading(true);
                loadMyProperties();
              }}
            >
              Try again
            </button>
          </div>
        ) : filteredProperties.length > 0 ? (
          <div className="agent-property-grid">
            {filteredProperties.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                phone={agent?.phone}
                onEdit={openEditForm}
                onDelete={handleDeleteProperty}
                deleting={String(deletingPropertyId) === String(property.id)}
              />
            ))}
          </div>
        ) : (
          <div className="agent-empty">
            <Search size={30} />

            <h3>
              {properties.length ? "No properties found" : "No properties yet"}
            </h3>

            <p>
              {properties.length
                ? "Try another location or search term."
                : "Add your first property to start receiving enquiries."}
            </p>

            {properties.length > 0 ? (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setSelectedArea("");
                }}
              >
                Clear search
              </button>
            ) : (
              <button type="button" onClick={openAddForm}>
                Add your first property
              </button>
            )}
          </div>
        )}
      </section>

      {/* FOOTER */}

      <footer className="agent-footer">
        <Link to="/" className="agent-brand">
          Lucky<span>Corp</span>
        </Link>

        <p>Helping you find a place to call home.</p>
      </footer>

      {/* ADD / EDIT MODAL */}

      {showForm && (
        <PropertyForm
          key={editingProperty?.id || "new-property"}
          property={editingProperty}
          onClose={closeForm}
          onSaved={loadMyProperties}
        />
      )}
    </main>
  );
}
