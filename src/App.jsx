import { useEffect, useMemo, useState, useRef, useCallback } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { API_BASE_URL } from "./config/api";
import {
  Menu,
  Search,
  MapPin,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Heart,
  BedDouble,
  Bath,
  Maximize2,
  SlidersHorizontal,
  X,
  Home,
  UserRound,
  ArrowUpRight,
} from "lucide-react";
import Footer from "./Footer";
const API_BASE = API_BASE_URL;

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85";

const money = (value, currency = "NGN") => {
  try {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: currency || "NGN",
      maximumFractionDigits: 0,
    }).format(Number(value) || 0);
  } catch {
    return `₦${new Intl.NumberFormat("en-NG").format(Number(value) || 0)}`;
  }
};

function getPropertyImage(path) {
  if (!path) return FALLBACK_IMAGE;

  if (/^https?:\/\//i.test(path)) return path;

  return `${API_BASE}/${String(path).replace(/^\/+/, "")}`;
}
function SelectField({
  label,
  value,
  onChange,
  options,
  placeholder,
  disabled = false,
}) {
  return (
    <label className="field">
      <span>{label}</span>

      <div className="select-wrap">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
        >
          <option value="">{placeholder}</option>

          {options.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <ChevronDown size={17} />
      </div>
    </label>
  );
}

function App() {
  // Property search filters
  const [location, setLocation] = useState("");
  const [showLocationSuggestions, setShowLocationSuggestions] = useState(false);
  const navigate = useNavigate();
  const [state, setState] = useState("");
  const [size, setSize] = useState("");
  const [propertyType, setPropertyType] = useState("");
  const [listingType, setListingType] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [searched, setSearched] = useState(false);
  const [sortMode, setSortMode] = useState("recommended");

  // Property gallery
  const [activeSlides, setActiveSlides] = useState({});

  // Properties and infinite scrolling
  const [properties, setProperties] = useState([]);
  const [propertiesLoading, setPropertiesLoading] = useState(true);
  const [propertiesError, setPropertiesError] = useState("");

  const [nextPage, setNextPage] = useState(2);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [moreError, setMoreError] = useState("");

  const loadMoreRef = useRef(false);
  const listingsEndRef = useRef(null);

  // Other interface states
  const [favorites, setFavorites] = useState([]);
  const [selected, setSelected] = useState(null);
  const [mobileMenu, setMobileMenu] = useState(false);

  // Authentication
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);

  const routeLocation = useLocation();

  useEffect(() => {
    if (routeLocation.pathname !== "/" || !routeLocation.hash) return;

    const sectionId = routeLocation.hash.substring(1);

    const timer = setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 150);

    return () => clearTimeout(timer);
  }, [routeLocation.pathname, routeLocation.hash]);

  // Check whether a user is logged in.

  // Check login session and monitor account status.
  useEffect(() => {
    let active = true;
    let checking = false;

    const checkSession = async () => {
      if (checking) return;

      checking = true;

      try {
        const response = await fetch(`${API_BASE}/auth/get-session.php`, {
          method: "GET",
          credentials: "include",
          headers: {
            Accept: "application/json",
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error("Unable to check login session.");
        }

        const loggedIn =
          data.logged_in === true || data.data?.logged_in === true;

        const currentUser = data.user || data.data?.user || null;

        if (!active) return;

        if (!loggedIn) {
          setIsLoggedIn(false);
          setUser(null);
          setShowProfileMenu(false);
          return;
        }

        if (currentUser) {
          currentUser.account_type = String(currentUser.account_type || "")
            .trim()
            .toLowerCase();
        }

        setIsLoggedIn(true);
        setUser(currentUser);
      } catch (error) {
        console.error("Session check failed:", error);
      } finally {
        checking = false;

        if (active) {
          setAuthLoading(false);
        }
      }
    };

    checkSession();

    const interval = setInterval(checkSession, 10000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  // Load available properties from the PHP API.
  const fetchProperties = useCallback(async (page = 1, append = false) => {
    if (append) {
      setLoadingMore(true);
      setMoreError("");
    } else {
      setPropertiesLoading(true);
      setPropertiesError("");
    }

    try {
      const response = await fetch(
        `${API_BASE}/properties/get-properties.php?page=${page}&per_page=8`,
      );

      if (!response.ok) {
        throw new Error("Unable to retrieve properties from the server.");
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || "Unable to load properties.");
      }

      const payload = data.data || data;
      const rows = payload.properties || [];

      const formattedProperties = rows.map((property) => ({
        id: Number(property.id),
        title: property.title || "Untitled property",

        location: [property.address, property.city, property.state]
          .filter(Boolean)
          .join(", "),

        state: property.state || "",

        type: property.bedrooms ? `${Number(property.bedrooms)} Bedroom` : "",

        propertyType: property.property_type || "Property",
        listingType: property.listing_type || "Sale",
        price: Number(property.price) || 0,
        currency: property.currency || "NGN",
        beds: Number(property.bedrooms) || 0,
        baths: Number(property.bathrooms) || 0,
        toilets: Number(property.toilets) || 0,

        area: property.area
          ? `${property.area} ${property.area_unit || "sqm"}`
          : "Area not specified",

        images: property.images?.length
          ? property.images.map((item) => getPropertyImage(item.image_path))
          : property.main_image
            ? [getPropertyImage(property.main_image)]
            : [FALLBACK_IMAGE],

        image: getPropertyImage(
          property.images?.[0]?.image_path || property.main_image,
        ),

        description:
          property.description || "No property description has been added yet.",

        address: property.address || "",
        city: property.city || "",
        createdAt: property.created_at || "",
        isFeatured: Boolean(Number(property.is_featured)),
      }));

      if (append) {
        setProperties((previous) => {
          const existingIds = new Set(previous.map((item) => item.id));

          const newProperties = formattedProperties.filter(
            (item) => !existingIds.has(item.id),
          );

          return [...previous, ...newProperties];
        });
      } else {
        setProperties(formattedProperties);
      }

      setHasMore(payload.has_more === true);
      setNextPage(payload.next_page || page + 1);
    } catch (error) {
      console.error("Property loading error:", error);

      if (append) {
        setMoreError(error.message || "Unable to load more properties.");
      } else {
        setPropertiesError(
          error.message || "Something went wrong while loading properties.",
        );
      }
    } finally {
      if (append) {
        setLoadingMore(false);
      } else {
        setPropertiesLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    fetchProperties(1, false);
  }, [fetchProperties]);

  // Automatically load more properties when the user reaches the bottom.
  useEffect(() => {
    const target = listingsEndRef.current;

    if (!target || !hasMore || propertiesLoading || loadingMore) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !loadMoreRef.current) {
          loadMoreRef.current = true;

          fetchProperties(nextPage, true).finally(() => {
            loadMoreRef.current = false;
          });
        }
      },
      {
        root: null,
        rootMargin: "300px",
        threshold: 0,
      },
    );

    observer.observe(target);

    return () => observer.disconnect();
  }, [hasMore, propertiesLoading, loadingMore, nextPage, fetchProperties]);

  // Logout
  const handleLogout = async () => {
    try {
      const response = await fetch(`${API_BASE}/auth/logout.php`, {
        method: "POST",
        credentials: "include",
      });

      const data = await response.json();

      if (data.success) {
        setIsLoggedIn(false);
        setUser(null);
        setShowProfileMenu(false);
      } else {
        alert(data.message || "Logout failed.");
      }
    } catch (error) {
      console.error("Logout error:", error);
      alert("Unable to log out. Please try again.");
    }
  };

  // Generate filter options from database properties.
  const stateOptions = useMemo(
    () =>
      [
        ...new Set(
          properties.map((property) => property.state).filter(Boolean),
        ),
      ].sort(),
    [properties],
  );

  // Only use properties belonging to the selected state.
  const stateProperties = useMemo(
    () => properties.filter((property) => property.state === state),
    [properties, state],
  );

  // Property types available in the selected state.
  const propertyTypeOptions = useMemo(
    () =>
      [
        ...new Set(
          stateProperties
            .map((property) => property.propertyType)
            .filter(Boolean),
        ),
      ].sort(),
    [stateProperties],
  );

  // Bedroom options available in the selected state.
  const bedroomOptions = useMemo(
    () =>
      [
        ...new Set(
          stateProperties
            .map((property) => property.beds)
            .filter((beds) => beds > 0),
        ),
      ]
        .sort((a, b) => a - b)
        .map((beds) => `${beds} Bedroom`),
    [stateProperties],
  );
  // Generate location suggestions from available properties.
  const locationSuggestions = useMemo(() => {
    if (!state || !location.trim()) return [];

    const locations = stateProperties.flatMap((property) => [
      property.city,
      property.address,
      [property.city, property.state].filter(Boolean).join(", "),
    ]);

    return [
      ...new Set(
        locations.map((item) => String(item || "").trim()).filter(Boolean),
      ),
    ]
      .filter((item) =>
        item.toLowerCase().includes(location.trim().toLowerCase()),
      )
      .slice(0, 6);
  }, [stateProperties, state, location]);

  // Filter and sort properties.
  const results = useMemo(() => {
    const filtered = properties.filter((property) => {
      const searchText =
        `${property.location} ${property.state} ${property.title}`.toLowerCase();

      return (
        (!state || property.state === state) &&
        (!size || property.type === size) &&
        (!propertyType || property.propertyType === propertyType) &&
        (!listingType ||
          property.listingType.toLowerCase() === listingType.toLowerCase()) &&
        (!minPrice || property.price >= Number(minPrice)) &&
        (!maxPrice || property.price <= Number(maxPrice)) &&
        (!location || searchText.includes(location.toLowerCase().trim()))
      );
    });

    if (sortMode === "price-low") {
      filtered.sort((a, b) => a.price - b.price);
    }

    if (sortMode === "price-high") {
      filtered.sort((a, b) => b.price - a.price);
    }

    if (sortMode === "newest") {
      filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    if (sortMode === "featured") {
      filtered.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
    }

    return filtered;
  }, [
    properties,
    location,
    state,
    size,
    propertyType,
    listingType,
    minPrice,
    maxPrice,
    sortMode,
  ]);

  // Clear all filters.
  const clearFilters = () => {
    setLocation("");
    setState("");
    setSize("");
    setPropertyType("");
    setListingType("");
    setMinPrice("");
    setMaxPrice("");
    setSearched(false);
  };
  const removeFilter = (filter) => {
    switch (filter) {
      case "state":
        setState("");
        setLocation("");
        setSize("");
        setPropertyType("");
        setListingType("");
        setMinPrice("");
        setMaxPrice("");
        break;

      case "location":
        setLocation("");
        break;

      case "size":
        setSize("");
        break;

      case "propertyType":
        setPropertyType("");
        break;

      case "listingType":
        setListingType("");
        break;

      case "minPrice":
        setMinPrice("");
        break;

      case "maxPrice":
        setMaxPrice("");
        break;

      default:
        break;
    }
  };

  // Save or remove a favourite property.
  const toggleFavorite = (id) => {
    setFavorites((old) =>
      old.includes(id) ? old.filter((item) => item !== id) : [...old, id],
    );
  };

  // Change property gallery image.
  const changeSlide = (propertyId, direction, imageCount) => {
    if (imageCount <= 1) return;

    setActiveSlides((previous) => {
      const currentIndex = previous[propertyId] || 0;

      const nextIndex = (currentIndex + direction + imageCount) % imageCount;

      return {
        ...previous,
        [propertyId]: nextIndex,
      };
    });
  };

  return (
    <div className="site-shell">
      {/* NAVIGATION */}
      <header className="topbar">
        <div className="nav-inner">
          <a className="brand" href="#search">
            <span className="logo-container">
              <img
                src="/luckyCorp_logo.jfif"
                alt="LuckyCorp Logo"
                className="brand-logo"
              />
              Lucky<span className="brand-accent">Corp</span>
            </span>
          </a>

          <nav className={mobileMenu ? "nav-links open" : "nav-links"}>
            <a
              className="active"
              href="#search"
              onClick={() => setMobileMenu(false)}
            >
              Find a home
            </a>

            <Link to="/agents" onClick={() => setMobileMenu(false)}>
              Find Agents
            </Link>

            {!authLoading && isLoggedIn && (
              <Link to="/settings" onClick={() => setMobileMenu(false)}>
                Settings
              </Link>
            )}
          </nav>

          <div className="nav-actions">
            {!authLoading && !isLoggedIn && (
              <>
                <Link to="/signin" className="login-btn signup-btn">
                  Log in
                </Link>

                <Link to="/signin" className="login-btn signup-btn">
                  Register
                </Link>
              </>
            )}

            {!authLoading && isLoggedIn && user && (
              <div className="nav-profile">
                <button
                  className="profile-trigger"
                  onClick={() => setShowProfileMenu((open) => !open)}
                  aria-expanded={showProfileMenu}
                  aria-label="Open profile menu"
                >
                  <div className="profile-avatar">
                    {user.profile_image ? (
                      <img
                        src={user.profile_image}
                        alt={user.first_name || "Profile"}
                      />
                    ) : (
                      `${user.first_name?.charAt(0) || ""}${
                        user.last_name?.charAt(0) || ""
                      }`
                    )}
                  </div>

                  <span className="profile-name">
                    {user.first_name} {user.last_name}
                  </span>

                  <ChevronDown size={16} />
                </button>

                {showProfileMenu && (
                  <div className="profile-dropdown">
                    <div className="dropdown-user-info">
                      <strong>
                        {user.first_name} {user.last_name}
                      </strong>

                      <span>{user.email}</span>
                    </div>

                    <div className="dropdown-divider"></div>

                    {user.account_type?.toLowerCase() === "agent" && (
                      <Link
                        to="/agent"
                        className="agent-profile-link"
                        onClick={() => setShowProfileMenu(false)}
                      >
                        <UserRound size={16} />
                        My Agent Profile
                        <ArrowUpRight size={15} />
                      </Link>
                    )}
                    <p className="account-status">
                      <UserRound size={16} />
                      Your account is active
                    </p>
                    <button className="logout-btn" onClick={handleLogout}>
                      Log out
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            className="menu-toggle"
            aria-label="Toggle navigation"
            aria-expanded={mobileMenu}
            onClick={() => setMobileMenu((open) => !open)}
          >
            {mobileMenu ? <X /> : <Menu />}
          </button>
        </div>
      </header>

      <main>
        {/* HERO SECTION */}
        <section className="hero" id="search">
          <div className="hero-copy">
            <div className="eyebrow">
              <span></span>
              YOUR NEXT CHAPTER STARTS HERE
            </div>

            <h1>
              Find a place
              <br />
              to <em>call home.</em>
            </h1>

            <p>
              Discover houses, apartments and land for sale or rent across
              Nigeria. Your next property is closer than you think.
            </p>

            <div className="trust-line">
              <span className="avatar-stack">
                <i>✓</i>
                <i>✓</i>
                <i>✓</i>
              </span>

              <span>Explore properties in communities across Nigeria</span>
            </div>
          </div>

          <div className="hero-art">
            <div className="art-circle circle-one"></div>
            <div className="art-circle circle-two"></div>

            <div className="floating-tag">
              <MapPin size={15} />
              Find your place
            </div>

            <div className="hero-image"></div>

            <div className="image-caption">
              <span>Spaces that feel like home</span>
              <span className="caption-dot"></span>
            </div>
          </div>
        </section>

        {/* PROPERTY SEARCH */}
        <section className="search-panel" aria-label="Search properties">
          <div className="panel-heading">
            <div>
              <span className="section-kicker">PROPERTY FINDER</span>

              <h2>Find your property</h2>
            </div>

            <span className="panel-note">
              <SlidersHorizontal size={15} />
              Narrow your search
            </span>
          </div>

          <p className="search-intro">
            Search properties for sale or rent across Nigeria.
          </p>

          <div className="filter-grid">
            {/* STATE - ALWAYS ENABLED */}
            <SelectField
              label="State"
              value={state}
              onChange={(value) => {
                setState(value);
                setLocation("");
                setSize("");
                setPropertyType("");
                setListingType("");
                setMinPrice("");
                setMaxPrice("");
                setShowLocationSuggestions(false);
              }}
              placeholder="Select state first"
              options={stateOptions}
            />

            {/* LOCATION */}
            <label className="field location-field">
              <span>Search area</span>

              <div className="location-autocomplete">
                <div className="input-wrap">
                  <MapPin size={17} />

                  <input
                    value={location}
                    disabled={!state}
                    onChange={(e) => {
                      setLocation(e.target.value);
                      setShowLocationSuggestions(true);
                    }}
                    onFocus={() => setShowLocationSuggestions(true)}
                    onBlur={() => setShowLocationSuggestions(false)}
                    placeholder={
                      state
                        ? "Enter city, area or property name"
                        : "Select a state first"
                    }
                    autoComplete="off"
                  />
                </div>

                {showLocationSuggestions && locationSuggestions.length > 0 && (
                  <div className="location-suggestions">
                    {locationSuggestions.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => {
                          setLocation(suggestion);
                          setShowLocationSuggestions(false);
                        }}
                      >
                        <MapPin size={15} />
                        <span>{suggestion}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </label>

            {/* PROPERTY TYPE */}
            <SelectField
              label="Property type"
              value={propertyType}
              onChange={setPropertyType}
              placeholder="All property types"
              options={propertyTypeOptions}
              disabled={!state}
            />

            {/* LISTING TYPE */}
            <SelectField
              label="Listing type"
              value={listingType}
              onChange={setListingType}
              placeholder="Sale or rent"
              options={["Sale", "Rent"]}
              disabled={!state}
            />

            {/* BEDROOMS */}
            <SelectField
              label="Bedrooms"
              value={size}
              onChange={setSize}
              placeholder="Any size"
              options={bedroomOptions}
              disabled={!state}
            />

            {/* MINIMUM PRICE */}
            <label className="field">
              <span>Minimum price</span>

              <div className="input-wrap price-input">
                <span className="naira">₦</span>

                <input
                  type="number"
                  min="0"
                  value={minPrice}
                  disabled={!state}
                  onChange={(e) => setMinPrice(e.target.value)}
                  placeholder={state ? "e.g. 500000" : "Select a state first"}
                />
              </div>
            </label>

            {/* MAXIMUM PRICE */}
            <label className="field">
              <span>Maximum price</span>

              <div className="input-wrap price-input">
                <span className="naira">₦</span>

                <input
                  type="number"
                  min="0"
                  value={maxPrice}
                  disabled={!state}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  placeholder={state ? "e.g. 85000000" : "Select a state first"}
                />
              </div>
            </label>
          </div>
          {(state ||
            location ||
            size ||
            propertyType ||
            listingType ||
            minPrice ||
            maxPrice) && (
            <div className="active-filters">
              <span className="active-filters-label">Active filters:</span>

              {[
                { key: "state", value: state },
                { key: "location", value: location },
                { key: "propertyType", value: propertyType },
                { key: "listingType", value: listingType },
                { key: "size", value: size },
                {
                  key: "minPrice",
                  value: minPrice
                    ? `Min ₦${Number(minPrice).toLocaleString()}`
                    : "",
                },
                {
                  key: "maxPrice",
                  value: maxPrice
                    ? `Max ₦${Number(maxPrice).toLocaleString()}`
                    : "",
                },
              ]
                .filter((filter) => filter.value)
                .map((filter) => (
                  <button
                    key={filter.key}
                    type="button"
                    className="active-filter-chip"
                    onClick={() => removeFilter(filter.key)}
                  >
                    {filter.value}
                    <X size={14} />
                  </button>
                ))}
            </div>
          )}
          <div className="search-actions">
            <button className="clear-btn" onClick={clearFilters}>
              Clear filters
            </button>

            <button
              className="search-btn"
              onClick={() => {
                setSearched(true);

                document.getElementById("listings")?.scrollIntoView({
                  behavior: "smooth",
                });
              }}
            >
              <Search size={18} />
              Search properties
            </button>
          </div>
        </section>

        {/* PROPERTY LISTINGS */}
        <section className="listings-section" id="listings">
          <div className="listing-heading">
            <div>
              <span className="section-kicker">AVAILABLE PROPERTIES</span>

              <h2>
                {location ||
                state ||
                size ||
                propertyType ||
                listingType ||
                minPrice ||
                maxPrice
                  ? "Your search results"
                  : "Explore properties"}{" "}
                <span className="result-count">
                  {propertiesLoading ? "…" : results.length}
                </span>
              </h2>

              <p>
                Explore available properties and find the right fit for you.
              </p>
            </div>

            <div className="sort-control">
              <label className="sr-only" htmlFor="property-sort">
                Sort properties
              </label>

              <select
                id="property-sort"
                className="sort-btn"
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value)}
                style={{
                  color: "#163f30",
                  backgroundColor: "#ffffff",
                  border: "1px solid #e6eae4",
                  WebkitTextFillColor: "#163f30",
                }}
              >
                <option
                  value="recommended"
                  style={{ color: "#163f30", backgroundColor: "#ffffff" }}
                >
                  Recommended
                </option>

                <option
                  value="featured"
                  style={{ color: "#163f30", backgroundColor: "#ffffff" }}
                >
                  Featured first
                </option>

                <option
                  value="newest"
                  style={{ color: "#163f30", backgroundColor: "#ffffff" }}
                >
                  Newest
                </option>

                <option
                  value="price-low"
                  style={{ color: "#163f30", backgroundColor: "#ffffff" }}
                >
                  Price: low to high
                </option>

                <option
                  value="price-high"
                  style={{ color: "#163f30", backgroundColor: "#ffffff" }}
                >
                  Price: high to low
                </option>
              </select>
            </div>
          </div>

          {propertiesLoading ? (
            <div className="empty-state">
              <h3>Loading properties...</h3>

              <p>Please wait while we retrieve available listings.</p>
            </div>
          ) : propertiesError ? (
            <div className="empty-state">
              <h3>We couldn't load the properties</h3>

              <p>{propertiesError}</p>

              <button onClick={fetchProperties}>Try again</button>
            </div>
          ) : results.length > 0 ? (
            <div className="property-grid">
              {results.map((property) => (
                <article className="property-card" key={property.id}>
                  {/* PROPERTY IMAGE GALLERY */}
                  <div className="property-photo">
                    {(() => {
                      const images = property.images?.length
                        ? property.images
                        : [property.image || FALLBACK_IMAGE];

                      const currentIndex = activeSlides[property.id] || 0;

                      return (
                        <>
                          <img
                            src={images[currentIndex]}
                            alt={`${property.title} - Image ${
                              currentIndex + 1
                            }`}
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = FALLBACK_IMAGE;
                            }}
                          />

                          {images.length > 1 && (
                            <>
                              <button
                                type="button"
                                className="gallery-arrow gallery-prev"
                                aria-label="Previous property image"
                                onClick={() =>
                                  changeSlide(property.id, -1, images.length)
                                }
                              >
                                <ChevronLeft size={20} />
                              </button>

                              <button
                                type="button"
                                className="gallery-arrow gallery-next"
                                aria-label="Next property image"
                                onClick={() =>
                                  changeSlide(property.id, 1, images.length)
                                }
                              >
                                <ChevronRight size={20} />
                              </button>

                              <div className="gallery-dots">
                                {images.map((image, index) => (
                                  <button
                                    key={`${property.id}-${index}`}
                                    type="button"
                                    className={
                                      currentIndex === index
                                        ? "gallery-dot active"
                                        : "gallery-dot"
                                    }
                                    aria-label={`Show image ${index + 1}`}
                                    onClick={() =>
                                      setActiveSlides((previous) => ({
                                        ...previous,
                                        [property.id]: index,
                                      }))
                                    }
                                  />
                                ))}
                              </div>
                            </>
                          )}
                        </>
                      );
                    })()}
                  </div>
                  {/* END PROPERTY IMAGE GALLERY */}

                  <div className="property-content">
                    <div className="property-location">
                      <MapPin size={14} />

                      {property.location || "Location not specified"}
                    </div>

                    <h3>{property.title}</h3>

                    <div className="property-specs">
                      {property.beds > 0 && (
                        <span>
                          <BedDouble size={16} />
                          {property.beds} Beds
                        </span>
                      )}

                      {property.baths > 0 && (
                        <span>
                          <Bath size={16} />
                          {property.baths} Baths
                        </span>
                      )}

                      <span>
                        <Maximize2 size={15} />
                        {property.area}
                      </span>
                    </div>

                    <div className="card-bottom">
                      <div>
                        <strong>
                          {money(property.price, property.currency)}
                        </strong>

                        <small>
                          {property.listingType === "Rent"
                            ? "Rental price"
                            : "Asking price"}
                        </small>
                      </div>

                      <button
                        className="view-btn"
                        onClick={() => navigate(`/property/${property.id}`)}
                      >
                        View details
                        <ArrowUpRight size={15} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">
                <Search size={24} />
              </div>

              <h3>
                {properties.length === 0
                  ? "No properties have been listed yet"
                  : "No properties found"}
              </h3>

              <p>
                {properties.length === 0
                  ? "New property listings will appear here when they are added."
                  : "Try adjusting your filters to see more available properties."}
              </p>

              {properties.length > 0 && (
                <button onClick={clearFilters}>Reset filters</button>
              )}
            </div>
          )}
        </section>

        {/* BOTTOM CALL TO ACTION */}
        <section className="bottom-cta" id="how-it-works">
          <div className="cta-icon">
            <Home size={22} />
          </div>

          <div>
            <h2>Still looking for the right place?</h2>

            <p>Keep exploring. Your next property could be one search away.</p>
          </div>

          <a href="#search">
            Start a new search
            <ArrowUpRight size={16} />
          </a>
          {/* INFINITE SCROLL */}
          {!propertiesLoading && properties.length > 0 && hasMore && (
            <div className="infinite-scroll-area" ref={listingsEndRef}>
              {loadingMore && (
                <p className="infinite-scroll-message">
                  Loading more properties...
                </p>
              )}

              {moreError && (
                <div className="infinite-scroll-error">
                  <p>{moreError}</p>

                  <button
                    type="button"
                    onClick={() => fetchProperties(nextPage, true)}
                  >
                    Try again
                  </button>
                </div>
              )}
            </div>
          )}

          {!hasMore && properties.length > 0 && (
            <p className="infinite-scroll-message">
              You've reached the end of available properties.
            </p>
          )}
        </section>
      </main>

      {/* FOOTER */}
      <Footer />

      {/* PROPERTY DETAILS MODAL */}
      {selected && (
        <div className="modal-backdrop" onClick={() => setSelected(null)}>
          <div className="details-modal" onClick={(e) => e.stopPropagation()}>
            <button
              className="modal-close"
              aria-label="Close property details"
              onClick={() => setSelected(null)}
            >
              <X size={20} />
            </button>

            <img
              src={selected.image}
              alt={selected.title}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = FALLBACK_IMAGE;
              }}
            />

            <div className="modal-body">
              <div className="property-location">
                <MapPin size={14} />

                {selected.location || "Location not specified"}
              </div>

              <h2>{selected.title}</h2>

              <strong className="modal-price">
                {money(selected.price, selected.currency)}{" "}
                <small>
                  {selected.listingType === "Rent"
                    ? "Rental price"
                    : "Asking price"}
                </small>
              </strong>

              <p>{selected.description}</p>

              <div className="property-specs">
                {selected.beds > 0 && (
                  <span>
                    <BedDouble size={16} />
                    {selected.beds} Beds
                  </span>
                )}

                {selected.baths > 0 && (
                  <span>
                    <Bath size={16} />
                    {selected.baths} Baths
                  </span>
                )}

                <span>
                  <Maximize2 size={16} />
                  {selected.area}
                </span>
              </div>

              <button
                className="search-btn contact-btn"
                onClick={() =>
                  alert(
                    "Contact / enquiry functionality can be connected next.",
                  )
                }
              >
                Enquire about this property
                <ArrowUpRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
