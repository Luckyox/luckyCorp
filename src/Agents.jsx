
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { API_BASE_URL } from "./config/api";
import {
  Search,
  MapPin,
  UserRound,
  ArrowUpRight,
  ArrowLeft,
} from "lucide-react";
import "./Agents.css";

const API_URL = `${API_BASE_URL}/agents/get-agents.php`;

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function Agents() {
  const [agents, setAgents] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAgents = async () => {
      try {
        const response = await fetch(API_URL);
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to load agents.");
        }

        setAgents(data.agents || data.data?.agents || []);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchAgents();
  }, []);

  const filteredAgents = useMemo(() => {
    const term = normalizeText(search);

    if (!term) return agents;

    const searchWords = term.split(/\s+/);

    return agents.filter((agent) => {
      const searchableInformation = normalizeText(
        [
          agent.first_name,
          agent.last_name,
          ...(agent.locations || []),
          ...(agent.property_types || []),
        ].join(" ")
      );

      return searchWords.every((word) =>
        searchableInformation.includes(word)
      );
    });
  }, [agents, search]);

  return (
    <main className="agents-page">
      <section className="agents-hero">
        <div className="agents-container">
          <Link to="/" className="agents-back-link">
            <ArrowLeft size={18} />
            Back to Homepage
          </Link>

          <span className="agents-eyebrow">
            LUCKYCORP PROFESSIONALS
          </span>

          <h1>Find the right agent.</h1>

          <p>
            Search for real-estate professionals by location,
            property type or agent name. Find someone who can
            help you get the property you want.
          </p>

          <div className="agents-search">
            <Search size={20} />

            <input
              type="search"
              placeholder="Search for agents by location, property type or agent name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search agents by location, property type or name"
            />

            {search && (
              <button
                onClick={() => setSearch("")}
                type="button"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="agents-list-section">
        <div className="agents-container">
          <div className="agents-heading">
            <div>
              <span className="agents-eyebrow">OUR NETWORK</span>
              <h2>Meet our agents</h2>
            </div>

            {!loading && !error && (
              <span className="agents-count">
                {filteredAgents.length}{" "}
                {filteredAgents.length === 1 ? "agent" : "agents"}
              </span>
            )}
          </div>

          {loading ? (
            <p className="agents-message">Loading agents...</p>
          ) : error ? (
            <p className="agents-message agents-error">{error}</p>
          ) : filteredAgents.length === 0 ? (
            <div className="agents-empty">
              <Search size={35} />

              <h3>No results found</h3>

              <p>
                {search
                  ? "We couldn't find an agent matching your search. Try another location, property type or name."
                  : "There are no registered agents yet."}
              </p>
            </div>
          ) : (
            <div className="agents-grid">
              {filteredAgents.map((agent) => (
                <article className="agent-card" key={agent.id}>
                  <div className="agent-card-avatar">
                    {agent.profile_image ? (
                      <img
                        src={agent.profile_image}
                        alt={`${agent.first_name} ${agent.last_name}`}
                      />
                    ) : (
                      <span>
                        {agent.first_name?.charAt(0)}
                        {agent.last_name?.charAt(0)}
                      </span>
                    )}
                  </div>

                  <div className="agent-card-info">
                    <span className="agent-role">
                      REAL ESTATE AGENT
                    </span>

                    <h3>
                      {agent.first_name} {agent.last_name}
                    </h3>

                    <p className="agent-location">
                      <MapPin size={15} />
                      {agent.locations?.length
                        ? agent.locations.slice(0, 2).join(" • ")
                        : "Location not listed"}
                    </p>

                    {agent.property_types?.length > 0 && (
                      <p className="agent-property-types">
                        {agent.property_types.slice(0, 3).join(", ")}
                      </p>
                    )}
                  </div>

                  <Link
                    to={`/agents/${agent.id}`}
                    className="agent-view-link"
                  >
                    View profile
                    <ArrowUpRight size={17} />
                  </Link>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default Agents;
