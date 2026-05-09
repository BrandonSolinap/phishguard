const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("PhishGuard AI backend is running");
});

app.post("/analyze-email", (req, res) => {
  const { emailText } = req.body;

  if (!emailText || emailText.trim() === "") {
    return res.status(400).json({
      error: "Email text is required"
    });
  }

  const lowerEmail = emailText.toLowerCase();

  let riskScore = 0;
  const warnings = [];
  const recommendations = [];

  const urgentWords = [
    "urgent",
    "immediately",
    "act now",
    "limited time",
    "verify now",
    "final warning"
  ];

  const credentialWords = [
    "password",
    "login",
    "account",
    "verify",
    "credentials",
    "security alert"
  ];

  const moneyWords = [
    "payment",
    "bank",
    "invoice",
    "refund",
    "wire transfer",
    "billing"
  ];

  const threatWords = [
    "locked",
    "suspended",
    "terminated",
    "unauthorized",
    "breach"
  ];

  urgentWords.forEach((word) => {
    if (lowerEmail.includes(word)) {
      riskScore += 12;
      warnings.push(`Uses urgent language: ${word}`);
    }
  });

  credentialWords.forEach((word) => {
    if (lowerEmail.includes(word)) {
      riskScore += 15;
      warnings.push(`Mentions sensitive account information: ${word}`);
    }
  });

  moneyWords.forEach((word) => {
    if (lowerEmail.includes(word)) {
      riskScore += 12;
      warnings.push(`Mentions financial information: ${word}`);
    }
  });

  threatWords.forEach((word) => {
    if (lowerEmail.includes(word)) {
      riskScore += 12;
      warnings.push(`Uses threatening or alarming language: ${word}`);
    }
  });

  const links = emailText.match(/https?:\/\/[^\s]+/g) || [];

  if (links.length > 0) {
    riskScore += 10;
    warnings.push(`Contains ${links.length} link(s)`);
  }

  links.forEach((link) => {
    const suspiciousReasons = [];

    if (link.startsWith("http://")) {
      riskScore += 20;
      suspiciousReasons.push("uses insecure HTTP instead of HTTPS");
    }

    if (link.includes("-")) {
      riskScore += 10;
      suspiciousReasons.push("contains hyphens, which are often used in fake login domains");
    }

    if (link.length > 75) {
      riskScore += 10;
      suspiciousReasons.push("is unusually long, which can hide the real destination");
    }

    if (/\d/.test(link)) {
      riskScore += 5;
      suspiciousReasons.push("contains numbers, which can sometimes appear in suspicious tracking or fake domains");
    }

    if (suspiciousReasons.length > 0) {
      warnings.push(`Suspicious link: ${link}`);
      suspiciousReasons.forEach((reason) => {
        warnings.push(`Reason: This link ${reason}.`);
      });
    }
  });

  if (lowerEmail.includes("click here")) {
    riskScore += 15;
    warnings.push("Uses a common phishing phrase: click here");
  }

  if (lowerEmail.includes("gift card")) {
    riskScore += 20;
    warnings.push("Mentions gift cards, which are common in scams");
  }

  if (lowerEmail.includes("do not share this email")) {
    riskScore += 15;
    warnings.push("Discourages sharing the message with others");
  }

  riskScore = Math.min(riskScore, 100);

  let riskLevel = "Low";

  if (riskScore >= 70) {
    riskLevel = "High";
    recommendations.push("Do not click any links in this email.");
    recommendations.push("Do not enter passwords or personal information.");
    recommendations.push("Verify the message by going directly to the official website.");
  } else if (riskScore >= 40) {
    riskLevel = "Medium";
    recommendations.push("Be cautious before clicking links or downloading attachments.");
    recommendations.push("Check the sender address carefully.");
    recommendations.push("Verify the request through another trusted source.");
  } else {
    recommendations.push("No major phishing indicators were found, but still verify unexpected messages.");
  }

  res.json({
    riskScore,
    riskLevel,
    warnings,
    recommendations,
    links,
    summary: `This email was rated as ${riskLevel} risk based on phishing indicators found in the message.`
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});