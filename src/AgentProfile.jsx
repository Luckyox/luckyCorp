import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  MapPin,
  Phone,
  Mail,
  BedDouble,
  Bath,
  Maximize2,
  Home,
  UserRound,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import { API_BASE_URL } from "./config/api";
import "./AgentProfile.css";

const API_BASE = API_BASE_URL;

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85";

function getImage(path) {
  if (!path) return FALLBACK_IMAGE;
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_BASE}/${String(path).replace(/^\/+/, "")}`;
}

function formatPrice(price, currency = "NGN") {
  try {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: currency || "NGN",
      maximumFractionDigits: 0,
    }).format(Number(price) || 0);
  } catch {
    return `₦${Number(price || 0).toLocaleString("en-NG")}`;
  }
}

function getWhatsAppNumber(phone) {
  if (!phone) return "";

  let number = String(phone).replace(/\D/g, "");

  if (number.startsWith("0")) {
    number = "234" + number.slice(1);
  }

  return number;
}

export default function AgentProfile() {
  const { id } = useParams();

  const [agent, setAgent] = useState(null);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [coverageAreas, setCoverageAreas] = useState([]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadAgent() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `${API_BASE}/agents/get-agent.php?id=${encodeURIComponent(id)}`,
          { signal: controller.signal },
        );

        const result = await response.json();

        if (!response.ok || result.success === false) {
          throw new Error(result.message || "Unable to load agent profile.");
        }

        const data = result.data || result;

        if (!data.agent) {
          throw new Error("Agent information was not found.");
        }

        setAgent(data.agent);
        setProperties(Array.isArray(data.properties) ? data.properties : []);
        setCoverageAreas(
          Array.isArray(data.coverage_areas) ? data.coverage_areas : [],
        );
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Agent profile error:", err);
          setError(err.message || "Unable to load this agent profile.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    if (id) loadAgent();

    return () => controller.abort();
  }, [id]);

  const groupedCoverage = coverageAreas.reduce((states, area) => {
    let state = states.find((item) => item.state_id === area.state_id);

    if (!state) {
      state = {
        state_id: area.state_id,
        state_name: area.state_name,
        lgas: [],
      };

      states.push(state);
    }

    let lga = state.lgas.find((item) => item.lga_id === area.lga_id);

    if (!lga) {
      lga = {
        lga_id: area.lga_id,
        lga_name: area.lga_name,
        communities: [],
      };

      state.lgas.push(lga);
    }

    lga.communities.push(area.area_name);

    return states;
  }, []);

  if (loading) {
    return (
      <main className="agent-profile-page">
        <div className="agent-profile-message">
          <div className="profile-loader"></div>
          <p>Loading agent profile...</p>
        </div>
      </main>
    );
  }

  if (error || !agent) {
    return (
      <main className="agent-profile-page">
        <div className="agent-profile-message">
          <h2>Agent profile unavailable</h2>
          <p>{error || "We couldn't find this agent."}</p>
          <Link to="/agents" className="profile-back-link">
            <ArrowLeft size={17} />
            Back to agents
          </Link>
        </div>
      </main>
    );
  }

  const fullName =
    `${agent.first_name || ""} ${agent.last_name || ""}`.trim() ||
    "LuckyCorp Agent";

  const whatsappNumber = getWhatsAppNumber(agent.phone);

  const whatsappMessage = encodeURIComponent(
    `Hello ${agent.first_name || "there"}, I found your profile on LuckyCorp and would like to make an enquiry.`,
  );

  return (
    <main className="agent-profile-page">
      <header className="agent-profile-nav">
        <Link to="/agents" className="profile-back-link">
          <ArrowLeft size={17} />
          Back to agents
        </Link>

        <Link to="/" className="profile-brand">
          Lucky<span>Corp</span>
        </Link>
      </header>

      <section className="agent-profile-container">
        {/* AGENT PROFILE */}
        <section className="agent-profile-card">
          <div className="agent-profile-avatar">
            {agent.profile_image ? (
              <img
                src={getImage(agent.profile_image)}
                alt={fullName}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <UserRound size={42} />
            )}
          </div>

          <div className="agent-profile-info">
            <div className="agent-profile-topline">
              <span className="agent-profile-eyebrow">
                <ShieldCheck size={15} />
                VERIFIED AGENT
              </span>
            </div>

            <h1>{fullName}</h1>

            <p className="agent-profile-role">Real Estate Agent at LuckyCorp</p>

            {agent.bio && <p className="agent-profile-bio">{agent.bio}</p>}

            <div className="agent-profile-contact">
              {agent.phone && (
                <a href={`tel:${agent.phone}`}>
                  <Phone size={17} />
                  <span>{agent.phone}</span>
                </a>
              )}

              {agent.email && (
                <a href={`mailto:${agent.email}`}>
                  <Mail size={17} />
                  <span>{agent.email}</span>
                </a>
              )}
            </div>

            {whatsappNumber && (
              <div className="agent-profile-actions">
                <a
                  href={`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="agent-whatsapp-btn"
                >
                  <MessageCircle size={18} />
                  Chat with {agent.first_name || "Agent"} on WhatsApp
                  <ArrowUpRight size={16} />
                </a>
              </div>
            )}
          </div>
        </section>

        {/* SERVICE LOCATIONS */}
        <section className="agent-public-coverage">
          <div className="agent-public-coverage-heading">
            <div>
              <span className="agent-profile-eyebrow">SERVICE LOCATIONS</span>
              <h2>Areas I Cover</h2>
              <p>
                Communities where {agent.first_name} provides property services.
              </p>
            </div>

            <span className="agent-coverage-count">
              {coverageAreas.length}{" "}
              {coverageAreas.length === 1 ? "Community" : "Communities"}
            </span>
          </div>

          {groupedCoverage.length > 0 ? (
            <div className="agent-public-coverage-list">
              {groupedCoverage.map((state) => (
                <div className="agent-public-state" key={state.state_id}>
                  <h3>
                    <MapPin size={18} />
                    {state.state_name} State
                  </h3>

                  {state.lgas.map((lga) => (
                    <div className="agent-public-lga" key={lga.lga_id}>
                      <strong>{lga.lga_name}</strong>

                      <div className="agent-public-community-tags">
                        {lga.communities.map((community, index) => (
                          <span key={`${lga.lga_id}-${index}`}>
                            {community}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          ) : (
            <div className="agent-public-coverage-empty">
              <MapPin size={24} />
              <p>This agent hasn't added any service locations yet.</p>
            </div>
          )}
        </section>

        {/* PROPERTY PORTFOLIO */}
        <section className="agent-properties-section">
          <div className="agent-properties-heading">
            <div>
              <span className="agent-profile-eyebrow">PROPERTY PORTFOLIO</span>
              <h2>Properties by {agent.first_name}</h2>
              <p>Explore properties listed by this agent.</p>
            </div>

            <span className="agent-property-count">
              {properties.length}{" "}
              {properties.length === 1 ? "Property" : "Properties"}
            </span>
          </div>

          {properties.length > 0 ? (
            <div className="agent-properties-grid">
              {properties.map((property) => {
                const location = [
                  property.address,
                  property.city,
                  property.state,
                ]
                  .filter(Boolean)
                  .join(", ");

                const image = getImage(
                  property.main_image ||
                    property.images?.find((item) => item.is_primary)
                      ?.image_path ||
                    property.images?.[0]?.image_path,
                );

                return (
                  <article className="agent-property-card" key={property.id}>
                    <Link
                      to={`/property/${property.id}`}
                      className="agent-property-image"
                    >
                      <img
                        src={image}
                        alt={property.title || "Property"}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = FALLBACK_IMAGE;
                        }}
                      />

                      {property.status && (
                        <span className="agent-property-status">
                          {property.status}
                        </span>
                      )}
                    </Link>

                    <div className="agent-property-content">
                      <div className="agent-property-location">
                        <MapPin size={15} />
                        {location || "Location not specified"}
                      </div>

                      <h3>{property.title || "Untitled property"}</h3>

                      <div className="agent-property-specs">
                        {Number(property.bedrooms) > 0 && (
                          <span>
                            <BedDouble size={16} />
                            {property.bedrooms} Beds
                          </span>
                        )}

                        {Number(property.bathrooms) > 0 && (
                          <span>
                            <Bath size={16} />
                            {property.bathrooms} Baths
                          </span>
                        )}

                        {property.area && (
                          <span>
                            <Maximize2 size={15} />
                            {property.area} {property.area_unit || "sqm"}
                          </span>
                        )}
                      </div>

                      <div className="agent-property-bottom">
                        <strong>
                          {formatPrice(property.price, property.currency)}
                        </strong>

                        <Link to={`/property/${property.id}`}>
                          View property
                          <ArrowUpRight size={16} />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="agent-profile-empty">
              <Home size={30} />
              <h3>No properties listed yet</h3>
              <p>This agent hasn't added any properties yet.</p>
            </div>
          )}
        </section>
      </section>

      <footer className="agent-profile-footer">
        © {new Date().getFullYear()} LuckyCorp. All rights reserved.
      </footer>
    </main>
  );
}
