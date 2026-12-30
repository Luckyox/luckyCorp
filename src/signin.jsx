
import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Pencil, Eye, EyeOff, ArrowLeft } from "lucide-react";
import { AUTH_API } from "./config/api";

const API_URL = AUTH_API;

export default function Sign() {
  const navigate = useNavigate();
  const googleButtonRef = useRef(null);

  const [googleCredential, setGoogleCredential] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [step, setStep] = useState("email");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [marketing, setMarketing] = useState(false);
  const [message, setMessage] = useState("");
  const [isExistingUser, setIsExistingUser] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resendCountdown, setResendCountdown] = useState(0);

  const [forgotPassword, setForgotPassword] = useState(false);
  const [resetEmailSent, setResetEmailSent] = useState(false);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [accountType, setAccountType] = useState("");
  const [propertyInterest, setPropertyInterest] = useState("");

  useEffect(() => {
    if (resendCountdown <= 0) return;

    const timer = setTimeout(() => {
      setResendCountdown((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [resendCountdown]);

  useEffect(() => {
    let cancelled = false;

    const initializeGoogle = () => {
      if (
        cancelled ||
        !window.google?.accounts?.id ||
        !googleButtonRef.current
      ) return;

      window.google.accounts.id.initialize({
        client_id:
          "1059974814979-446od4d85mbb09n6aa4btvar5322mhq9.apps.googleusercontent.com",
        callback: async (response) => {
          if (!response.credential) {
            setMessage("Google authentication failed. Please try again.");
            return;
          }

          try {
            setLoading(true);
            setMessage("");

            const result = await apiRequest("google-signin.php", {
              credential: response.credential,
            });

            if (result.is_new_user) {
              setGoogleCredential(response.credential);
              setFirstName(result.google_user.first_name || "");
              setLastName(result.google_user.last_name || "");
              setEmail(result.google_user.email || "");
              setStep("details");
            } else {
              setMessage("Google sign-in successful!");
              navigate("/");
            }
          } catch (error) {
            setMessage(error.message);
          } finally {
            setLoading(false);
          }
        },
      });

      googleButtonRef.current.innerHTML = "";

      window.google.accounts.id.renderButton(
        googleButtonRef.current,
        {
          theme: "outline",
          size: "large",
          shape: "rectangular",
          text: "continue_with",
          width: Math.min(400, googleButtonRef.current.clientWidth),
        },
      );
    };

    const scriptUrl = "https://accounts.google.com/gsi/client";
    let script = document.querySelector(`script[src="${scriptUrl}"]`);

    if (window.google?.accounts?.id) {
      initializeGoogle();
    } else if (script) {
      script.addEventListener("load", initializeGoogle);
    } else {
      script = document.createElement("script");
      script.src = scriptUrl;
      script.async = true;
      script.defer = true;
      script.onload = initializeGoogle;
      document.head.appendChild(script);
    }

    return () => {
      cancelled = true;
      if (script) script.removeEventListener("load", initializeGoogle);
    };
  }, []);

  async function apiRequest(endpoint, data) {
    const response = await fetch(`${API_URL}/${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(data),
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Something went wrong.");
    }

    return result;
  }

  async function handleResendCode() {
    if (loading || resendCountdown > 0) return;

    setMessage("");

    try {
      setLoading(true);

      const result = await apiRequest("send-code.php", {
        email: email.trim(),
      });

      setResendCountdown(result.resend_wait || 60);
      setMessage("A new verification code has been sent to your email.");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleForgotPassword(event) {
    event.preventDefault();

    if (loading) return;

    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email)) {
      setMessage("Please enter a valid email address.");
      return;
    }

    setMessage("");

    try {
      setLoading(true);

      const result = await apiRequest("forgot-password.php", {
        email: email.trim(),
      });

      setResetEmailSent(true);
      setMessage(result.message);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleNext(event) {
    event.preventDefault();

    if (loading) return;

    setMessage("");

    try {
      setLoading(true);

      if (step === "email") {
        if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email)) {
          setMessage("Please enter a valid email address.");
          return;
        }

        const result = await apiRequest("check-email.php", {
          email: email.trim(),
        });

        setIsExistingUser(Boolean(result.exists));
        setStep(result.exists ? "password" : "details");
        setPassword("");
        return;
      }

      if (step === "details") {
        if (!firstName.trim() || !lastName.trim() || !phone.trim() || !accountType) {
          setMessage("Please complete all required personal information.");
          return;
        }

        if (googleCredential) {
          await apiRequest("complete-google-registration.php", {
            credential: googleCredential,
            phone: phone.trim(),
            account_type: accountType,
            property_interest: propertyInterest,
            marketing_opt_out: marketing ? 1 : 0,
          });

          setMessage("Your LuckyCorp account has been created!");
          navigate("/");
          return;
        }

        setStep("password");
        return;
      }

      if (step === "password") {
        if (!password.trim()) {
          setMessage("Please enter your password.");
          return;
        }

        if (isExistingUser) {
          const result = await apiRequest("login.php", {
            email: email.trim(),
            password,
          });

          if (result.verification_required) {
            setStep("verification");
            setCode("");
            setMessage("Your email is not verified yet. Please enter your verification code.");
            return;
          }

          setMessage("Login successful!");
          navigate("/");
          return;
        }

        await apiRequest("register.php", {
          first_name: firstName.trim(),
          last_name: lastName.trim(),
          phone: phone.trim(),
          account_type: accountType,
          property_interest: propertyInterest,
          email: email.trim(),
          password,
          marketing_opt_out: marketing ? 1 : 0,
        });

        setCode("");
        setStep("verification");
        setResendCountdown(60);
        setMessage("Your verification code has been sent. Please check your email.");
        return;
      }

      if (step === "verification") {
        if (!/^\d{6}$/.test(code)) {
          setMessage("Please enter your 6-digit verification code.");
          return;
        }

        await apiRequest("verify-code.php", {
          email: email.trim(),
          code,
          marketing_opt_out: marketing ? 1 : 0,
        });

        setMessage("Email verified successfully!");
        navigate("/");
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  function closeForgotPassword() {
    setForgotPassword(false);
    setResetEmailSent(false);
    setMessage("");
  }

  return (
    <main className="page">
      <section className="login">

        {forgotPassword ? (
          <>
            <Link to="/" className="brand">LuckyCorp</Link>

            <button
              type="button"
              className="back-link"
              onClick={closeForgotPassword}
              style={{ display: "flex", alignItems: "center", gap: "7px" }}
            >
              <ArrowLeft size={16} /> Back to sign in
            </button>

            {!resetEmailSent ? (
              <>
                <h1>Forgot your password?</h1>

                <p>
                  Enter the email address associated with your LuckyCorp
                  account. We'll send you a link to reset your password.
                </p>

                <form onSubmit={handleForgotPassword}>
                  <label htmlFor="forgot-email">Email address</label>

                  <input
                    id="forgot-email"
                    type="email"
                    autoComplete="email"
                    placeholder="e.g. name@domain.com"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setMessage("");
                    }}
                    required
                  />

                  <button className="next-button" type="submit" disabled={loading}>
                    {loading ? "Sending..." : "Send reset link"}
                  </button>

                  {message && <p className="signin-message">{message}</p>}
                </form>
              </>
            ) : (
              <>
                <h1>Check your email</h1>
                <p>{message}</p>
                <p>
                  If your email is registered with LuckyCorp, you should
                  receive a password reset link shortly. Please also check
                  your spam folder.
                </p>

                <button
                  type="button"
                  className="next-button"
                  onClick={closeForgotPassword}
                >
                  Return to sign in
                </button>
              </>
            )}
          </>
        ) : (
          <>
            <Link to="/" className="brand">LuckyCorp</Link>

            <h1>
              {step === "email" ? (
                <>Sign in or register with<br className="desktop-break" /> LuckyCorp</>
              ) : step === "details" ? (
                "Tell us about yourself"
              ) : step === "password" ? (
                isExistingUser ? "Welcome back" : "Create your password"
              ) : (
                "We sent a code to your email"
              )}
            </h1>

            {step === "verification" ? (
              <>
                <div className="email-section">
                  <p>We just sent the code to</p>
                  <div className="email-display">
                    <span>{email}</span>
                    <button
                      type="button"
                      aria-label="Edit email"
                      onClick={() => {
                        setStep("email");
                        setMessage("");
                      }}
                    >
                      <Pencil size={17} />
                    </button>
                  </div>
                </div>

                <form onSubmit={handleNext}>
                  <label htmlFor="verification-code">Enter code</label>

                  <input
                    id="verification-code"
                    className="verification-input"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    value={code}
                    onChange={(event) => {
                      setCode(event.target.value.replace(/\D/g, ""));
                      setMessage("");
                    }}
                    required
                  />

                  <button
                    type="button"
                    className="back-link resend-link"
                    onClick={handleResendCode}
                    disabled={loading || resendCountdown > 0}
                  >
                    {loading ? "Please wait..." : resendCountdown > 0 ? `Resend code in ${resendCountdown}s` : "Send a new code"}
                  </button>

                  <button className="next-button" type="submit" disabled={loading}>
                    {loading ? "Please wait..." : "Next"}
                  </button>

                  {message && <p className="signin-message">{message}</p>}

                  <label className="marketing-option">
                    <input
                      type="checkbox"
                      checked={marketing}
                      onChange={(event) => setMarketing(event.target.checked)}
                    />
                    <span>
                      I do not wish to know what LuckyCorp can do for me or hear
                      about property news.
                    </span>
                  </label>
                </form>

                <p className="legal-text">
                  You can unsubscribe or update your preferences at anytime in your
                  account. To find out more on how we process your personal data and
                  the means of electronic communications we use, see and agree to
                  our <a href="/privacy-policy">Privacy Policy</a>. By signing in,
                  you accept our <a href="/terms">Terms</a>.
                </p>
              </>
            ) : step === "details" ? (
              <>
                <p>
                  Please provide a few details so we can get to know you and serve
                  you better.
                </p>

                <form onSubmit={handleNext}>
                  <label htmlFor="first-name">First name</label>
                  <input
                    id="first-name"
                    type="text"
                    placeholder="Enter your first name"
                    autoComplete="given-name"
                    value={firstName}
                    onChange={(event) => {
                      setFirstName(event.target.value);
                      setMessage("");
                    }}
                    required
                  />

                  <label htmlFor="last-name">Last name</label>
                  <input
                    id="last-name"
                    type="text"
                    placeholder="Enter your last name"
                    autoComplete="family-name"
                    value={lastName}
                    onChange={(event) => {
                      setLastName(event.target.value);
                      setMessage("");
                    }}
                    required
                  />

                  <label htmlFor="phone">Phone number</label>
                  <input
                    id="phone"
                    type="tel"
                    placeholder="Enter your phone number"
                    autoComplete="tel"
                    value={phone}
                    onChange={(event) => {
                      setPhone(event.target.value);
                      setMessage("");
                    }}
                    required
                  />

                  <label htmlFor="account-type">Account type</label>
                  <select
                    id="account-type"
                    value={accountType}
                    onChange={(event) => {
                      setAccountType(event.target.value);
                      setMessage("");
                    }}
                    required
                  >
                    <option value="">Select account type</option>
                    <option value="Renter">Renter</option>
                    <option value="Agent">Agent</option>
                    <option value="Landlord">Landlord</option>
                    <option value="Buyer">Buyer</option>
                    <option value="Seller">Seller</option>
                  </select>

                  <label htmlFor="property-interest">
                    What are you looking for? (Optional)
                  </label>
                  <select
                    id="property-interest"
                    value={propertyInterest}
                    onChange={(event) => {
                      setPropertyInterest(event.target.value);
                      setMessage("");
                    }}
                  >
                    <option value="">Select an option</option>
                    <option value="Buying a property">Buying a property</option>
                    <option value="Renting a property">Renting a property</option>
                    <option value="Selling a property">Selling a property</option>
                    <option value="Listing a property for rent">Listing a property for rent</option>
                    <option value="Just exploring">Just exploring</option>
                  </select>

                  <button
                    type="button"
                    className="back-link"
                    onClick={() => {
                      setStep("email");
                      setMessage("");
                    }}
                  >
                    Change email address
                  </button>

                  <button className="next-button" type="submit" disabled={loading}>
                    Next
                  </button>

                  {message && <p className="signin-message">{message}</p>}
                </form>
              </>
            ) : (
              <>
                {step === "password" && (
                  <div className="email-section">
                    <p>{isExistingUser ? "Signing in with" : "Creating an account with"}</p>
                    <div className="email-display">
                      <span>{email}</span>
                      <button
                        type="button"
                        aria-label="Edit email"
                        onClick={() => {
                          setStep("email");
                          setMessage("");
                        }}
                      >
                        <Pencil size={17} />
                      </button>
                    </div>
                  </div>
                )}

                <form onSubmit={handleNext}>
                  {step === "email" && (
                    <>
                      <label htmlFor="email">Email address</label>
                      <input
                        id="email"
                        type="email"
                        autoComplete="email"
                        placeholder="e.g. name@domain.com"
                        value={email}
                        onChange={(event) => {
                          setEmail(event.target.value);
                          setMessage("");
                        }}
                        required
                      />
                    </>
                  )}

                  {step === "password" && (
                    <>
                      <label htmlFor="password" className="password-label">
                        Password
                      </label>

                      <div className="password-input-wrapper">
                        <input
                          id="password"
                          type={showPassword ? "text" : "password"}
                          value={password}
                          onChange={(event) => {
                            setPassword(event.target.value);
                            setMessage("");
                          }}
                          placeholder="Enter your password"
                        />

                        <button
                          type="button"
                          className="password-toggle"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? "Hide password" : "Show password"}
                        >
                          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>

                      {isExistingUser && (
                        <button
                          type="button"
                          className="back-link forgot-password-link"
                          onClick={() => {
                            setForgotPassword(true);
                            setResetEmailSent(false);
                            setMessage("");
                          }}
                        >
                          Forgot password?
                        </button>
                      )}

                      {!isExistingUser && (
                        <button
                          type="button"
                          className="back-link"
                          onClick={() => {
                            setStep("details");
                            setMessage("");
                          }}
                        >
                          Back to personal information
                        </button>
                      )}
                    </>
                  )}

                  <button className="next-button" type="submit" disabled={loading}>
                    {loading ? "Please wait..." : step === "email" ? "Next" : isExistingUser ? "Sign in" : "Create account"}
                  </button>

                  {message && <p className="signin-message">{message}</p>}
                </form>

                {step === "email" && (
                  <>
                    <div className="divider">
                      <span>or continue with</span>
                    </div>

                    <div
                      ref={googleButtonRef}
                      className="google-button-container"
                    ></div>

                    <p className="terms">
                      By signing in you accept our <a href="/terms">Terms</a> and{" "}
                      <a href="/privacy-policy">Privacy Policy</a>
                    </p>
                  </>
                )}
              </>
            )}
          </>
        )}
      </section>
    </main>
  );
}
