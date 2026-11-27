// PhishBuster - Home Page Interactions (js/home.js)

// ---------- 1. Interactive Pixel Mosaic ----------
const colors = ["#c8402a", "#e0a526", "#1f7a72", "#23395b", "#d9b98a", "#e9d9b8"];
let shift = 0;
const mosaicBox = document.getElementById("mosaic-box");

function buildMosaic() {
  if (!mosaicBox) return;
  mosaicBox.innerHTML = "";
  for (let r = 0; r < 3; r++) {
    const row = document.createElement("div");
    row.className = "mosaic-row";
    for (let c = 0; c < 28; c++) {
      const pixel = document.createElement("div");
      pixel.className = "pixel";
      let index = (c * 3 + r * 5 + shift) % colors.length;
      if ((c + r * 2 + shift) % 5 === 0) {
        index = 5;
      }
      pixel.style.backgroundColor = colors[index];
      row.appendChild(pixel);
    }
    mosaicBox.appendChild(row);
  }
}

if (mosaicBox) {
  mosaicBox.addEventListener("click", () => {
    shift += 1;
    buildMosaic();
  });
  buildMosaic();
}

// ---------- 2. Risk Filter Chips ----------
const chipAll = document.getElementById("chip-all");
const chipHigh = document.getElementById("chip-high");
const chipMedium = document.getElementById("chip-medium");
const countText = document.getElementById("count-text");

function filterCards(level, activeChip) {
  chipAll.classList.remove("active");
  chipHigh.classList.remove("active");
  chipMedium.classList.remove("active");
  activeChip.classList.add("active");

  let shown = 0;
  for (let i = 1; i <= 6; i++) {
    const card = document.getElementById(`card-${i}`);
    if (level === "all" || card.classList.contains(level)) {
      card.classList.remove("hidden");
      shown += 1;
    } else {
      card.classList.add("hidden");
    }
  }
  countText.textContent = `Showing ${shown} of 6 scams`;
}

chipAll.addEventListener("click", () => filterCards("all", chipAll));
chipHigh.addEventListener("click", () => filterCards("risk-high", chipHigh));
chipMedium.addEventListener("click", () => filterCards("risk-medium", chipMedium));

// ---------- 3. "See example" Card Toggles ----------
for (let i = 1; i <= 6; i++) {
  const btn = document.getElementById(`toggle-${i}`);
  const example = document.getElementById(`example-${i}`);

  btn.addEventListener("click", () => {
    if (example.classList.contains("open")) {
      example.classList.remove("open");
      btn.textContent = "See example";
    } else {
      example.classList.add("open");
      btn.textContent = "Hide example";
    }
  });
}

// ---------- 4. "Did you know?" Rotating Tips ----------
const tips = [
  "Real companies never charge a fee to give you an internship or an offer letter.",
  "You never need to enter your UPI PIN or scan a QR code to receive money.",
  "Check official university notices on the campus LMS before clicking urgent links.",
  "No scholarship office will ever ask for your bank OTP on WhatsApp or SMS."
];

let tipIndex = 0;
const tipText = document.getElementById("tip-text");
const tipBtn = document.getElementById("tip-btn");

if (tipText && tipBtn) {
  tipText.textContent = tips[tipIndex];
  tipBtn.addEventListener("click", () => {
    tipIndex = (tipIndex + 1) % tips.length;
    tipText.textContent = tips[tipIndex];
  });
}
