const input     = document.getElementById("pwInput");
const bar       = document.getElementById("bar");
const label     = document.getElementById("label");
const scoreEl   = document.getElementById("score");
const tips      = document.getElementById("tips");
const toggleBtn = document.getElementById("toggleBtn");

// Show / Hide password
toggleBtn.addEventListener("click", () => {
  if (input.type === "password") {
    input.type = "text";
    toggleBtn.textContent = "Hide";
  } else {
    input.type = "password";
    toggleBtn.textContent = "Show";
  }
});

// Send to Flask every time user types
input.addEventListener("input", async () => {
  const pw = input.value;

  // If empty, reset everything
  if (!pw) {
    bar.style.width   = "0%";
    label.textContent = "—";
    label.style.color = "#f1f5f9";
    scoreEl.textContent = "Score: —";
    tips.innerHTML    = "";
    return;
  }

  // Send password to Flask
  const response = await fetch("/check", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password: pw })
  });

  const result = await response.json();

  // Color based on label
  const colors = {
    "Very Weak":  "#ef4444",
    "Weak":       "#f97316",
    "Fair":       "#eab308",
    "Strong":     "#22c55e",
    "Very Strong":"#06b6d4"
  };
  const color = colors[result.label];

  // Update bar
  bar.style.width      = result.score + "%";
  bar.style.background = color;

  // Update label and score
  label.textContent    = result.label;
  label.style.color    = color;
  scoreEl.textContent  = "Score: " + result.score + "/100";

  // Update tips
  tips.innerHTML = "";
  result.tips.forEach(tip => {
    const li = document.createElement("li");
    li.textContent = "→ " + tip;
    tips.appendChild(li);
  });
});

// Password Generator
const generateBtn = document.getElementById("generateBtn");

generateBtn.addEventListener("click", () => {
  const password = generatePassword();

  // Put it in the input box
  input.value = password;
  input.type  = "text";
  toggleBtn.textContent = "Hide";

  // Trigger the strength check automatically
  input.dispatchEvent(new Event("input"));
});

function generatePassword() {
  const upper   = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const lower   = "abcdefghijklmnopqrstuvwxyz";
  const digits  = "0123456789";
  const symbols = "!@#$%^&*()_+-=[]{}";

  const allChars = upper + lower + digits + symbols;

  let password = "";

  // Guarantee at least one of each type
  password += upper  [Math.floor(Math.random() * upper.length)];
  password += lower  [Math.floor(Math.random() * lower.length)];
  password += digits [Math.floor(Math.random() * digits.length)];
  password += symbols[Math.floor(Math.random() * symbols.length)];

  // Fill the rest randomly up to 16 characters
  for (let i = 4; i < 16; i++) {
    password += allChars[Math.floor(Math.random() * allChars.length)];
  }

  // Shuffle so the guaranteed chars aren't always at the start
  return password.split("").sort(() => Math.random() - 0.5).join("");
}
