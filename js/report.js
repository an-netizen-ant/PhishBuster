// PhishBuster - Official Report Form & Validation (js/report.js)

const reports = [];

const reportForm = document.getElementById("report-form");
const nameInput = document.getElementById("report-name");
const dateInput = document.getElementById("report-date");
const categoryInput = document.getElementById("report-category");
const descInput = document.getElementById("report-description");
const senderInput = document.getElementById("report-sender");
const lostYes = document.getElementById("lost-yes");
const lostNo = document.getElementById("lost-no");
const amountGroup = document.getElementById("amount-group");
const amountInput = document.getElementById("report-amount");
const utrInput = document.getElementById("report-utr");
const successBox = document.getElementById("report-success");
const successSummary = document.getElementById("success-summary");
const complaintText = document.getElementById("complaint-text");
const copyBtn = document.getElementById("copy-btn");

// Helper: check if name contains only letters/spaces and at least one vowel
function isValidName(name) {
  let letters = 0;
  let hasVowel = false;
  const vowels = "aeiou";
  const lower = name.toLowerCase();

  for (let i = 0; i < lower.length; i++) {
    const ch = lower.charAt(i);
    if (ch >= "a" && ch <= "z") {
      letters += 1;
      if (vowels.includes(ch)) hasVowel = true;
    } else if (ch !== " " && ch !== ".") {
      return false;
    }
  }
  return letters >= 2 && hasVowel;
}

// Helper: check if text contains only binary digits
function isBinaryOnly(text) {
  let hasDigit = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text.charAt(i);
    if (ch === "0" || ch === "1") {
      hasDigit = true;
    } else if (ch !== " ") {
      return false;
    }
  }
  return hasDigit;
}

// Helper: check if description has real readable words instead of gibberish
function isReadableDescription(text) {
  const words = text.trim().split(" ");
  let readableCount = 0;
  let junkCount = 0;
  const vowels = "aeiou";

  for (let i = 0; i < words.length; i++) {
    const w = words[i].toLowerCase();
    if (w === "") continue;

    let letters = 0;
    let digits = 0;
    let vowelCount = 0;

    for (let j = 0; j < w.length; j++) {
      const ch = w.charAt(j);
      if (ch >= "a" && ch <= "z") {
        letters += 1;
        if (vowels.includes(ch)) vowelCount += 1;
      } else if (ch >= "0" && ch <= "9") {
        digits += 1;
      }
    }

    if ((letters >= 2 && digits >= 2) || (letters >= 4 && vowelCount === 0)) {
      junkCount += 1;
    } else if ((letters >= 2 || w === "i" || w === "a") && vowelCount >= 1 && digits === 0) {
      readableCount += 1;
    }
  }

  return readableCount >= 3 && junkCount < 2;
}

// Helper: check if UTR has >= 6 characters, at least 1 digit, and no spaces
function isValidUtr(utr) {
  if (utr.length < 6 || utr.includes(" ")) {
    return false;
  }
  for (let i = 0; i < utr.length; i++) {
    const ch = utr.charAt(i);
    if (ch >= "0" && ch <= "9") {
      return true;
    }
  }
  return false;
}

// Show amount and UTR fields only when "Yes" is selected
function toggleAmount() {
  if (lostYes.checked) {
    amountGroup.classList.remove("hidden");
  } else {
    amountGroup.classList.add("hidden");
    amountInput.value = "";
    utrInput.value = "";
    document.getElementById("err-amount").textContent = "";
    document.getElementById("err-utr").textContent = "";
  }
}

lostYes.addEventListener("click", toggleAmount);
lostNo.addEventListener("click", toggleAmount);

// Validate fields on submit and generate official complaint text
reportForm.addEventListener("submit", (event) => {
  event.preventDefault();

  let valid = true;
  document.getElementById("err-name").textContent = "";
  document.getElementById("err-category").textContent = "";
  document.getElementById("err-contact").textContent = "";
  document.getElementById("err-description").textContent = "";
  document.getElementById("err-sender").textContent = "";
  document.getElementById("err-money-lost").textContent = "";
  document.getElementById("err-amount").textContent = "";
  document.getElementById("err-utr").textContent = "";

  const rawName = nameInput.value.trim();
  if (rawName !== "" && !isValidName(rawName)) {
    document.getElementById("err-name").textContent = "Please enter a valid name with letters (or leave blank).";
    valid = false;
  }

  const category = categoryInput.value;
  if (category === "") {
    document.getElementById("err-category").textContent = "Please select a scam category.";
    valid = false;
  }

  const contactRadio = document.querySelector('input[name="contactMethod"]:checked');
  let contactMethod = "";
  if (contactRadio === null) {
    document.getElementById("err-contact").textContent = "Please choose a contact method.";
    valid = false;
  } else {
    contactMethod = contactRadio.value;
  }

  const description = descInput.value.trim();
  if (description.length < 20 || !isReadableDescription(description)) {
    document.getElementById("err-description").textContent = "Please write a clear description (min 20 chars with real words).";
    valid = false;
  }

  const rawSender = senderInput.value.trim();
  if (rawSender !== "" && (rawSender.length < 4 || isBinaryOnly(rawSender))) {
    document.getElementById("err-sender").textContent = "Please enter a valid email, phone, or UPI ID (not binary).";
    valid = false;
  }

  const moneyRadio = document.querySelector('input[name="moneyLost"]:checked');
  let moneyLost = "";
  let amount = 0;
  const rawUtr = utrInput.value.trim();

  if (moneyRadio === null) {
    document.getElementById("err-money-lost").textContent = "Please select Yes or No.";
    valid = false;
  } else {
    moneyLost = moneyRadio.value;
    if (moneyLost === "Yes") {
      const cleanAmount = amountInput.value * 1;
      if (amountInput.value.trim() === "" || cleanAmount <= 0) {
        document.getElementById("err-amount").textContent = "Please enter an amount greater than 0.";
        valid = false;
      } else {
        amount = cleanAmount;
      }

      if (rawUtr !== "" && !isValidUtr(rawUtr)) {
        document.getElementById("err-utr").textContent = "UTR must be at least 6 characters with numbers and no spaces.";
        valid = false;
      }
    }
  }

  if (!valid) {
    successBox.classList.add("hidden");
    return;
  }

  const complainantName = rawName === "" ? "Complainant (Student)" : rawName;
  const incidentDate = dateInput.value === "" ? "Not specified" : dateInput.value;
  const sender = rawSender === "" ? "Not provided" : rawSender;
  const utrNumber = rawUtr === "" ? "Not provided" : rawUtr;

  // Push new report object into reports array
  const reportObj = {
    id: reports.length + 1,
    complainant: complainantName,
    date: incidentDate,
    category: category,
    contactMethod: contactMethod,
    description: description,
    sender: sender,
    moneyLost: moneyLost,
    amount: amount,
    utr: utrNumber
  };
  reports.push(reportObj);

  // Build formal, ready-to-file cybercrime complaint letter
  let financialSection = "Financial Loss: None (Attempted Fraud)";
  if (moneyLost === "Yes") {
    financialSection = `Financial Loss: Rs. ${amount}\nTransaction / UTR Ref: ${utrNumber}`;
  }

  complaintText.value = `To,
The Officer-in-Charge,
National Cyber Crime Reporting Portal (cybercrime.gov.in) / Cyber Crime Cell

Subject: Formal Complaint Regarding Online Fraud (${category})

Respected Sir/Madam,

I am writing to formally report an incident of suspected online/cyber fraud for necessary legal action and investigation.

1. Complainant Name: ${complainantName}
2. Date of Incident: ${incidentDate}
3. Category of Fraud: ${category}
4. Medium of Contact: ${contactMethod}
5. Suspected Sender / ID / Number: ${sender}
6. ${financialSection}

Statement of Facts:
${description}

Action Requested:
Kindly register this complaint, trace the suspected sender/recipient account details, and initiate appropriate action (including lien/freeze of fraudulent bank/UPI accounts if applicable). Supporting screenshots and transaction records are attached.

Yours sincerely,
${complainantName}
(Draft Ref: #SSB-${reportObj.id})`;

  complaintText.scrollTop = 0;

  successSummary.textContent = `Official complaint #${reportObj.id} generated and added to reports (Total this session: ${reports.length}).`;
  successBox.classList.remove("hidden");
  copyBtn.textContent = "Copy Complaint to Clipboard";
});

// Copy to clipboard handler
copyBtn.addEventListener("click", () => {
  complaintText.select();
  document.execCommand("copy");
  copyBtn.textContent = "Copied to Clipboard!";
});

// Clear errors and hide boxes on reset
document.getElementById("reset-btn").addEventListener("click", () => {
  amountGroup.classList.add("hidden");
  successBox.classList.add("hidden");
  document.getElementById("err-name").textContent = "";
  document.getElementById("err-category").textContent = "";
  document.getElementById("err-contact").textContent = "";
  document.getElementById("err-description").textContent = "";
  document.getElementById("err-sender").textContent = "";
  document.getElementById("err-money-lost").textContent = "";
  document.getElementById("err-amount").textContent = "";
  document.getElementById("err-utr").textContent = "";
  copyBtn.textContent = "Copy Complaint to Clipboard";
});
