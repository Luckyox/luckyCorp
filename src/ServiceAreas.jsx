import { useEffect, useMemo, useState } from "react";
import { MapPin, Plus, Save, X } from "lucide-react";
import { API_BASE_URL } from "./config/api";
import "./ServiceAreas.css";

const API_BASE = API_BASE_URL;

const API = {
  states: `${API_BASE}/locations/get-states.php`,
  lgas: `${API_BASE}/locations/get-lgas.php`,
  areas: `${API_BASE}/locations/get-areas.php`,
  addArea: `${API_BASE}/locations/add-area.php`,
  saveCoverage: `${API_BASE}/locations/save-coverage.php`,
  getCoverage: `${API_BASE}/locations/get-coverage.php`,
};

async function readResponse(response) {
  const text = await response.text();

  let result;

  try {
    result = JSON.parse(text);
  } catch {
    throw new Error("The server returned an invalid response.");
  }

  if (!response.ok || result.success === false) {
    throw new Error(result.message || "Something went wrong.");
  }

  return result;
}

export default function ServiceAreas() {
  const [states, setStates] = useState([]);
  const [lgas, setLgas] = useState([]);
  const [areas, setAreas] = useState([]);

  const [selectedAreas, setSelectedAreas] = useState([]);
  const [activeState, setActiveState] = useState("");
  const [activeLga, setActiveLga] = useState("");

  const [newAreaName, setNewAreaName] = useState("");

  const [loading, setLoading] = useState(true);
  const [loadingLgas, setLoadingLgas] = useState(false);
  const [loadingAreas, setLoadingAreas] = useState(false);
  const [addingArea, setAddingArea] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const selectedStateIds = useMemo(
    () => [...new Set(selectedAreas.map((area) => String(area.state_id)))],
    [selectedAreas],
  );

  const activeStateName =
    states.find((state) => String(state.id) === String(activeState))?.name ||
    "";

  const selectedInActiveState = selectedAreas.filter(
    (area) => String(area.state_id) === String(activeState),
  );

  // Load states and the agent's existing coverage.
  useEffect(() => {
    let cancelled = false;

    async function loadInitialData() {
      try {
        setLoading(true);
        setError("");

        const [statesResponse, coverageResponse] = await Promise.all([
          fetch(API.states, {
            credentials: "include",
            headers: { Accept: "application/json" },
          }),
          fetch(API.getCoverage, {
            credentials: "include",
            headers: { Accept: "application/json" },
          }),
        ]);

        const [statesResult, coverageResult] = await Promise.all([
          readResponse(statesResponse),
          readResponse(coverageResponse),
        ]);

        if (cancelled) return;

        const stateList = Array.isArray(statesResult.data)
          ? statesResult.data
          : [];

        const coverageData = coverageResult.data || {};
        const savedAreas = Array.isArray(coverageData.areas)
          ? coverageData.areas
          : [];

        setStates(stateList);

        setSelectedAreas(
          savedAreas.map((area) => ({
            id: String(area.area_id),
            name: area.area_name,
            is_custom: Number(area.is_custom) === 1,
            lga_id: String(area.lga_id),
            lga_name: area.lga_name,
            state_id: String(area.state_id),
            state_name: area.state_name,
          })),
        );

        if (savedAreas.length > 0) {
          setActiveState(String(savedAreas[0].state_id));
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Unable to load your service areas.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadInitialData();

    return () => {
      cancelled = true;
    };
  }, []);

  // Load LGAs whenever the active state changes.
  useEffect(() => {
    if (!activeState) {
      setLgas([]);
      setActiveLga("");
      return;
    }

    let cancelled = false;

    async function loadLgas() {
      try {
        setLoadingLgas(true);
        setActiveLga("");
        setAreas([]);

        const response = await fetch(
          `${API.lgas}?state_id=${encodeURIComponent(activeState)}`,
          {
            credentials: "include",
            headers: { Accept: "application/json" },
          },
        );

        const result = await readResponse(response);

        if (!cancelled) {
          setLgas(Array.isArray(result.data) ? result.data : []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Unable to load LGAs.");
        }
      } finally {
        if (!cancelled) setLoadingLgas(false);
      }
    }

    loadLgas();

    return () => {
      cancelled = true;
    };
  }, [activeState]);

  // Load communities whenever the active LGA changes.
  useEffect(() => {
    if (!activeLga) {
      setAreas([]);
      return;
    }

    let cancelled = false;

    async function loadAreas() {
      try {
        setLoadingAreas(true);

        const response = await fetch(
          `${API.areas}?lga_id=${encodeURIComponent(activeLga)}`,
          {
            credentials: "include",
            headers: { Accept: "application/json" },
          },
        );

        const result = await readResponse(response);

        if (!cancelled) {
          setAreas(Array.isArray(result.data) ? result.data : []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Unable to load communities.");
        }
      } finally {
        if (!cancelled) setLoadingAreas(false);
      }
    }

    loadAreas();

    return () => {
      cancelled = true;
    };
  }, [activeLga]);

  const chooseState = (event) => {
    const stateId = event.target.value;

    setError("");
    setMessage("");

    if (!stateId) {
      setActiveState("");
      return;
    }

    const alreadySelected = selectedStateIds.includes(String(stateId));

    if (!alreadySelected && selectedStateIds.length >= 3) {
      setError("You can select a maximum of 3 states.");
      return;
    }

    setActiveState(String(stateId));
  };

  const toggleArea = (area) => {
    const areaId = String(area.id);

    setError("");
    setMessage("");

    const alreadySelected = selectedAreas.some(
      (item) => String(item.id) === areaId,
    );

    if (alreadySelected) {
      setSelectedAreas((previous) =>
        previous.filter((item) => String(item.id) !== areaId),
      );
      return;
    }

    const stateCount = selectedAreas.filter(
      (item) => String(item.state_id) === String(activeState),
    ).length;

    if (stateCount >= 10) {
      setError("You can select a maximum of 10 communities in one state.");
      return;
    }

    if (selectedAreas.length >= 30) {
      setError("You can select a maximum of 30 communities overall.");
      return;
    }

    const currentLga = lgas.find(
      (lga) => String(lga.id) === String(activeLga),
    );

    setSelectedAreas((previous) => [
      ...previous,
      {
        id: areaId,
        name: area.name,
        is_custom: Number(area.is_custom) === 1,
        lga_id: String(activeLga),
        lga_name: currentLga?.name || "",
        state_id: String(activeState),
        state_name: activeStateName,
      },
    ]);
  };

  const addCommunity = async (event) => {
    event.preventDefault();

    const name = newAreaName.trim();

    if (!name || !activeLga) return;

    try {
      setAddingArea(true);
      setError("");
      setMessage("");

      const response = await fetch(API.addArea, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          lga_id: Number(activeLga),
          name,
        }),
      });

      const result = await readResponse(response);
      const newArea = result.data || {};

      if (!newArea.id) {
        throw new Error("The community was added, but its ID was not returned.");
      }

      const refreshedResponse = await fetch(
        `${API.areas}?lga_id=${encodeURIComponent(activeLga)}`,
        {
          credentials: "include",
          headers: { Accept: "application/json" },
        },
      );

      const refreshedResult = await readResponse(refreshedResponse);
      const refreshedAreas = Array.isArray(refreshedResult.data)
        ? refreshedResult.data
        : [];

      setAreas(refreshedAreas);

      const matchingArea = refreshedAreas.find(
        (area) => String(area.id) === String(newArea.id),
      );

      if (matchingArea) {
        toggleArea(matchingArea);
      }

      setNewAreaName("");
      setMessage(result.message || "Community added successfully.");
    } catch (err) {
      setError(err.message || "Unable to add this community.");
    } finally {
      setAddingArea(false);
    }
  };

  const removeState = (stateId) => {
    setSelectedAreas((previous) =>
      previous.filter((area) => String(area.state_id) !== String(stateId)),
    );

    if (String(activeState) === String(stateId)) {
      setActiveState("");
    }

    setError("");
    setMessage("");
  };

  const saveCoverage = async () => {
    try {
      setSaving(true);
      setError("");
      setMessage("");

      const response = await fetch(API.saveCoverage, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          area_ids: selectedAreas.map((area) => Number(area.id)),
        }),
      });

      const result = await readResponse(response);

      setMessage(
        result.message || "Your service areas have been saved successfully.",
      );
    } catch (err) {
      setError(err.message || "Unable to save your service areas.");
    } finally {
      setSaving(false);
    }
  };

  const groupedAreas = selectedStateIds.map((stateId) => {
    const stateAreas = selectedAreas.filter(
      (area) => String(area.state_id) === String(stateId),
    );

    return {
      stateId,
      stateName: stateAreas[0]?.state_name || "Selected state",
      areas: stateAreas,
    };
  });

  return (
    <section className="service-coverage-section" id="service-areas">
      <div className="service-coverage-heading">
        <div className="service-coverage-title">
          <div className="service-coverage-icon">
            <MapPin size={20} />
          </div>

          <div>
            <span className="listings-eyebrow">YOUR SERVICE LOCATIONS</span>
            <h2>Areas I Cover</h2>
            <p>
              Choose the communities where you provide property services.
            </p>
          </div>
        </div>

        <div className="service-coverage-count">
          {selectedAreas.length}/30 communities
        </div>
      </div>

      {loading ? (
        <p className="service-coverage-muted">Loading your service areas...</p>
      ) : (
        <>
          <div className="service-coverage-limits">
            You can cover up to 3 states, with a maximum of 10 communities
            in each state.
          </div>

          <div className="service-coverage-selectors">
            <label className="service-coverage-field">
              State
              <select value={activeState} onChange={chooseState}>
                <option value="">Select a state</option>
                {states.map((state) => (
                  <option key={state.id} value={state.id}>
                    {state.name}
                    {selectedStateIds.includes(String(state.id))
                      ? " (selected)"
                      : ""}
                  </option>
                ))}
              </select>
            </label>

            <label className="service-coverage-field">
              Local Government Area
              <select
                value={activeLga}
                onChange={(event) => setActiveLga(event.target.value)}
                disabled={!activeState || loadingLgas}
              >
                <option value="">
                  {loadingLgas ? "Loading LGAs..." : "Select an LGA"}
                </option>
                {lgas.map((lga) => (
                  <option key={lga.id} value={lga.id}>
                    {lga.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {activeState && activeLga && (
            <div className="service-community-picker">
              <div className="service-community-heading">
                <div>
                  <h3>Choose communities</h3>
                  <p>
                    {selectedInActiveState.length}/10 selected in{" "}
                    {activeStateName}
                  </p>
                </div>
              </div>

              {loadingAreas ? (
                <p className="service-coverage-muted">
                  Loading communities...
                </p>
              ) : areas.length > 0 ? (
                <div className="service-community-list">
                  {areas.map((area) => {
                    const checked = selectedAreas.some(
                      (item) => String(item.id) === String(area.id),
                    );

                    return (
                      <label
                        className={
                          checked
                            ? "service-community-option selected"
                            : "service-community-option"
                        }
                        key={area.id}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleArea(area)}
                        />
                        <span>{area.name}</span>
                        {Number(area.is_custom) === 1 && (
                          <small>Agent added</small>
                        )}
                      </label>
                    );
                  })}
                </div>
              ) : (
                <p className="service-coverage-muted">
                  No communities have been added to this LGA yet. You can add
                  one below.
                </p>
              )}

              <form className="service-add-community" onSubmit={addCommunity}>
                <label htmlFor="new-service-community">
                  Can't find your community?
                </label>

                <div className="service-add-community-row">
                  <input
                    id="new-service-community"
                    type="text"
                    value={newAreaName}
                    onChange={(event) => setNewAreaName(event.target.value)}
                    placeholder="Enter community name"
                    maxLength={100}
                  />

                  <button
                    type="submit"
                    disabled={addingArea || !newAreaName.trim()}
                  >
                    <Plus size={16} />
                    {addingArea ? "Adding..." : "Add community"}
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="service-selected-summary">
            <div className="service-selected-heading">
              <h3>Your selected coverage</h3>
              <span>{selectedAreas.length} communities</span>
            </div>

            {groupedAreas.length > 0 ? (
              <div className="service-selected-groups">
                {groupedAreas.map((group) => (
                  <div className="service-selected-group" key={group.stateId}>
                    <div className="service-selected-group-heading">
                      <strong>{group.stateName}</strong>
                      <span>{group.areas.length}/10</span>
                      <button
                        type="button"
                        onClick={() => removeState(group.stateId)}
                        aria-label={`Remove all coverage in ${group.stateName}`}
                      >
                        <X size={15} />
                        Remove state
                      </button>
                    </div>

                    <div className="service-selected-tags">
                      {group.areas.map((area) => (
                        <span className="service-selected-tag" key={area.id}>
                          {area.name}
                          <button
                            type="button"
                            onClick={() => toggleArea({ id: area.id })}
                            aria-label={`Remove ${area.name}`}
                          >
                            <X size={13} />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="service-coverage-muted">
                You haven't selected any service communities yet.
              </p>
            )}
          </div>

          {error && <p className="service-coverage-error">{error}</p>}
          {message && <p className="service-coverage-success">{message}</p>}

          <div className="service-coverage-actions">
            <button
              type="button"
              className="service-save-button"
              onClick={saveCoverage}
              disabled={saving || loading}
            >
              <Save size={17} />
              {saving ? "Saving coverage..." : "Save service areas"}
            </button>
          </div>
        </>
      )}
    </section>
  );
}