from flask import Flask, render_template, request, jsonify
import re

app = Flask(__name__)

COMMON = {"password", "123456", "qwerty", "admin", "letmein", "abc123"}

def check_password(pw):
    score = 0
    tips  = []

    # Length check
    if len(pw) >= 8:
        score += 20
    else:
        tips.append("Use at least 8 characters")

    if len(pw) >= 12:
        score += 10

    # Character type checks
    if re.search(r"[A-Z]", pw):
        score += 15
    else:
        tips.append("Add uppercase letters (A–Z)")

    if re.search(r"[a-z]", pw):
        score += 15
    else:
        tips.append("Add lowercase letters (a–z)")

    if re.search(r"\d", pw):
        score += 15
    else:
        tips.append("Add numbers (0–9)")

    if re.search(r"[^A-Za-z0-9]", pw):
        score += 20
    else:
        tips.append("Add symbols (!@#$...)")

    # Penalty checks
    if re.search(r"(.)\1{2,}", pw):
        score -= 10
        tips.append("Avoid repeated characters (aaa, 111)")

    if re.search(r"123|abc|qwerty", pw, re.IGNORECASE):
        score -= 15
        tips.append("Avoid common patterns (123, abc)")

    # Common password check
    if pw.lower() in COMMON:
        score = 0
        tips.append("This is a very common password!")

    # Keep score between 0 and 100
    score = max(0, min(100, score))

    # Label
    if   score < 20: label = "Very Weak"
    elif score < 40: label = "Weak"
    elif score < 60: label = "Fair"
    elif score < 80: label = "Strong"
    else:            label = "Very Strong"

    return {"score": score, "label": label, "tips": tips}


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/check", methods=["POST"])
def check():
    data = request.get_json()
    pw   = data.get("password", "")
    return jsonify(check_password(pw))


if __name__ == "__main__":
    app.run(debug=True)
