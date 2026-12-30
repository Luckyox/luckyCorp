
import React from "react";
import { Link } from "react-router-dom";
import {
  House,
  Users,
  ArrowUpRight,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import "./Footer.css";

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <footer className="lucky-footer">
      <div className="footer-container">
        <div className="footer-main">
          {/* Brand */}
          <div className="footer-brand">
            <Link to="/" className="footer-logo">
              LuckyCorp
            </Link>

            <p>
              Find your place. Discover better possibilities.
              Your next property journey starts with LuckyCorp.
            </p>
          </div>

          {/* Explore */}
          <div className="footer-column">
            <h3>Explore</h3>
            <Link to="/">Home</Link>
            <Link to="/#listings">Browse Properties</Link>
            <Link to="/agents">Find Agents</Link>
          </div>

          {/* Account */}
          <div className="footer-column">
            <h3>Account</h3>
            <Link to="/signin">Sign In</Link>
            <Link to="/signin">Create Account</Link>
            <Link to="/agent">Agent Dashboard</Link>
          </div>

          {/* Discover */}
          <div className="footer-column">
            <h3>Discover</h3>
            <Link to="/#listings">
              <MapPin size={15} />
              Properties
            </Link>

            <Link to="/agents">
              <Users size={15} />
              Our Agents
            </Link>

            <a href="#search">
              <House size={15} />
              LuckyCorp Home
            </a>
          </div>
        </div>

        {/* Bottom */}
        <div className="footer-bottom">
          <p>
            © {new Date().getFullYear()} LuckyCorp. All rights reserved.
          </p>

          <p>
            Making property discovery easier.
          </p>

          <button
            type="button"
            className="footer-back-top"
            onClick={scrollToTop}
          >
            Back to top <ArrowUpRight size={15} />
          </button>
        </div>
      </div>
    </footer>
  );
}
