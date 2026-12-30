import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Eye, EyeOff, ArrowLeft, CheckCircle } from "lucide-react";
import { AUTH_API } from "./config/api";

const API_URL = AUTH_API;

export default function ResetPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");

    if (!token) {
      setMessage("This password reset link is invalid or incomplete.");
      return;
    }

    if (password.length < 8) {
      setMessage("Your password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Your passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/reset-password.php`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          token,
          password,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to reset your password.");
      }

      setSuccess(true);
      setMessage(
        result.message || "Your password has been reset successfully.",
      );
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#f7f8f5",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "30px 18px",
        fontFamily: "'DM Sans', sans-serif",
      }}
    >
      <section
        style={{
          width: "100%",
          maxWidth: "460px",
          background: "#fff",
          border: "1px solid #e6eae4",
          borderRadius: "18px",
          padding: "38px 30px",
          boxShadow: "0 12px 40px rgba(22,63,48,0.06)",
        }}
      >
        <Link
          to="/"
          style={{
            display: "inline-block",
            color: "#236b4c",
            fontSize: "25px",
            fontWeight: 800,
            textDecoration: "none",
            marginBottom: "35px",
          }}
        >
          LuckyCorp
        </Link>

        {success ? (
          <div style={{ textAlign: "center" }}>
            <CheckCircle
              size={54}
              color="#236b4c"
              style={{ marginBottom: "18px" }}
            />

            <h1 style={{ color: "#163f30", fontSize: "25px" }}>
              Password updated!
            </h1>

            <p style={{ color: "#778078", lineHeight: 1.7 }}>{message}</p>

            <button
              type="button"
              onClick={() => navigate("/signin")}
              style={buttonStyle}
            >
              Continue to sign in
            </button>
          </div>
        ) : (
          <>
            <h1
              style={{
                color: "#163f30",
                fontSize: "27px",
                margin: "0 0 10px",
              }}
            >
              Create a new password
            </h1>

            <p
              style={{
                color: "#778078",
                fontSize: "14px",
                lineHeight: 1.7,
                marginBottom: "28px",
              }}
            >
              Choose a strong password you haven't used before.
            </p>

            <form onSubmit={handleSubmit}>
              <label style={labelStyle}>New password</label>

              <div style={inputWrapperStyle}>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter new password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="new-password"
                  required
                  style={inputStyle}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={eyeButtonStyle}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>

              <label style={labelStyle}>Confirm new password</label>

              <div style={inputWrapperStyle}>
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Enter password again"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  autoComplete="new-password"
                  required
                  style={inputStyle}
                />

                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  style={eyeButtonStyle}
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>

              <p
                style={{
                  color: "#778078",
                  fontSize: "12px",
                  margin: "-5px 0 20px",
                }}
              >
                Your password must be at least 8 characters long.
              </p>

              {message && (
                <p
                  role="alert"
                  style={{
                    color: "#b42318",
                    background: "#fff1f0",
                    padding: "11px",
                    borderRadius: "8px",
                    fontSize: "13px",
                    lineHeight: 1.5,
                  }}
                >
                  {message}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                style={{
                  ...buttonStyle,
                  opacity: loading ? 0.7 : 1,
                  cursor: loading ? "not-allowed" : "pointer",
                }}
              >
                {loading ? "Updating password..." : "Reset password"}
              </button>
            </form>

            <Link
              to="/signin"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "7px",
                marginTop: "23px",
                color: "#236b4c",
                textDecoration: "none",
                fontSize: "13px",
                fontWeight: 600,
              }}
            >
              <ArrowLeft size={15} />
              Back to sign in
            </Link>
          </>
        )}
      </section>
    </main>
  );
}

const labelStyle = {
  display: "block",
  color: "#163f30",
  fontSize: "13px",
  fontWeight: 600,
  marginBottom: "8px",
};

const inputWrapperStyle = {
  display: "flex",
  alignItems: "center",
  border: "1px solid #e6eae4",
  borderRadius: "9px",
  marginBottom: "20px",
  background: "#fff",
};

const inputStyle = {
  width: "100%",
  minWidth: 0,
  border: "none",
  outline: "none",
  padding: "14px",
  fontSize: "14px",
  background: "transparent",
  color: "#163f30",
};

const eyeButtonStyle = {
  border: "none",
  background: "transparent",
  color: "#778078",
  padding: "10px 13px",
  cursor: "pointer",
};

const buttonStyle = {
  width: "100%",
  border: "none",
  borderRadius: "9px",
  padding: "15px",
  background: "#236b4c",
  color: "#fff",
  fontSize: "14px",
  fontWeight: 700,
  cursor: "pointer",
  marginTop: "8px",
};
