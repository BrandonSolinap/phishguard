import { useState } from "react";
import "./App.css";

function App() {
  const [emailText, setEmailText] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const analyzeEmail = async () => {
    setError("");
    setResult(null);

    if (emailText.trim() === "") {
      setError("Please paste an email before analyzing.");
      return;
    }

    try {
      const response = await fetch("http://localhost:5001/analyze-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ emailText })
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Something went wrong.");
        return;
      }

      setResult(data);
    } catch (err) {
      setError("Could not connect to the backend server.");
    }
  };

  const getRiskClass = () => {
    if (!result) return "";
    if (result.riskLevel === "High") return "risk-high";
    if (result.riskLevel === "Medium") return "risk-medium";
    return "risk-low";
  };

  return (
    <div className="page">
      <div className="container">
        <h1>PhishGuard AI</h1>
        <p className="subtitle">
          Paste an email below to check for possible phishing indicators.
        </p>

        <textarea
          value={emailText}
          onChange={(e) => setEmailText(e.target.value)}
          placeholder="Paste suspicious email text here..."
        />

        <div className="button-row">
          <button onClick={analyzeEmail}>Analyze Email</button>

          <button
            className="secondary-button"
            onClick={() => {
              setEmailText(
                "URGENT: Your account has been locked. Click here to verify your password immediately: http://fake-login-example.com"
              );
              setResult(null);
              setError("");
            }}
          >
            Load Example
          </button>

          <button
            className="secondary-button"
            onClick={() => {
              setEmailText("");
              setResult(null);
              setError("");
            }}
          >
            Clear
          </button>
        </div>

        {error && <p className="error">{error}</p>}

        {result && (
          <div className="result-card">
            <h2>Analysis Result</h2>

            <div className={`risk-box ${getRiskClass()}`}>
              <p>
                <strong>Risk Level:</strong> {result.riskLevel}
              </p>
              <p>
                <strong>Risk Score:</strong> {result.riskScore}/100
              </p>
            </div>

            <p>{result.summary}</p>

            <h3>Warnings</h3>
            {result.warnings.length > 0 ? (
              <ul>
                {result.warnings.map((warning, index) => (
                  <li key={index}>{warning}</li>
                ))}
              </ul>
            ) : (
              <p>No major phishing indicators found.</p>
            )}

            <h3>Recommendations</h3>
            {result.recommendations.length > 0 ? (
              <ul>
                {result.recommendations.map((recommendation, index) => (
                  <li key={index}>{recommendation}</li>
                ))}
              </ul>
            ) : (
              <p>No recommendations available.</p>
            )}

            <h3>Detected Links</h3>
            {result.links.length > 0 ? (
              <ul>
                {result.links.map((link, index) => (
                  <li key={index}>{link}</li>
                ))}
              </ul>
            ) : (
              <p>No links detected.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;