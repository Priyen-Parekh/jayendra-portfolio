"""Jayendra Singh Bhati portfolio: Flask entrypoint for local use and Vercel."""
from pathlib import Path
from flask import Flask, render_template, send_from_directory

BASE_DIR = Path(__file__).resolve().parent
app = Flask(__name__, static_folder=None)

@app.get("/")
def home():
    return render_template("index.html")

@app.get("/styles.css")
def stylesheet():
    # Local development fallback. Vercel serves public/styles.css from its CDN.
    return send_from_directory(BASE_DIR / "public", "styles.css")

@app.get("/portfolio.js")
def portfolio_script():
    return send_from_directory(BASE_DIR / "public", "portfolio.js")

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000)
