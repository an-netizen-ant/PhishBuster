// PhishBuster - Message Checker & Quiz (js/check.js)

// 1. Rules array for checking suspicious words
const scamRules = [
  { flag: "Asks for upfront registration, kit, or processing fee", words: ["registration fee", "pay fee", "pay rs", "rs.", "shipping", "inr", "rupees", "kit fee", "pay"], points: 25 },
  { flag: "Creates urgent deadline or panic pressure", words: ["urgent", "within 1 hour", "tonight", "immediately", "last chance", "expires today"], points: 20 },
  { flag: "UPI PIN / QR trick to receive money", words: ["upi pin", "scan qr", "enter pin", "collect request", "receive money", "upi"], points: 35 },
  { flag: "Asks for OTP, password, or bank details", words: ["otp", "bank details", "password", "aadhaar", "cvv", "scammed"], points: 35 },
  { flag: "Promises free prize or guaranteed job", words: ["guaranteed internship", "you won", "free tablet", "free laptop", "congratulations", "lucky winner"], points: 25 },
  { flag: "Suspicious or shortened link", words: ["bit.ly", "tinyurl", "http://", "click here", "claim now"], points: 20 }
];

const messageInput = document.getElementById("message-input");
const checkerError = document.getElementById("checker-error");
const checkerResult = document.getElementById("checker-result");
const riskLevelEl = document.getElementById("risk-level");
const riskScoreEl = document.getElementById("risk-score");
const matchedFlagsEl = document.getElementById("matched-flags");
const checkBtn = document.getElementById("check-btn");
const sampleBtn = document.getElementById("sample-btn");
const clearBtn = document.getElementById("clear-btn");

// Helper: check if input is only binary 0s and 1s
function isBinaryText(text) {
  let hasDigit = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text.charAt(i);
    if (ch === "0" || ch === "1") {
      hasDigit = true;
    } else if (ch !== " " && ch !== "\n" && ch !== "\r") {
      return false;
    }
  }
  return hasDigit;
}

// Helper: check if message contains readable words (catches random gibberish)
function isReadableMessage(text) {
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
        if (vowels.includes(ch)) {
          vowelCount += 1;
        }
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

  return readableCount >= 2 && junkCount < 2;
}

// Analyze message text and display risk score + matched flags
function checkMessage() {
  const text = messageInput.value.trim();
  if (text === "") {
    checkerError.textContent = "Please enter a message first.";
    checkerError.classList.remove("hidden");
    checkerResult.classList.add("hidden");
    return;
  }

  if (isBinaryText(text)) {
    checkerError.textContent = "Binary input detected. Please paste readable text instead of 0s and 1s.";
    checkerError.classList.remove("hidden");
    checkerResult.classList.add("hidden");
    return;
  }

  if (!isReadableMessage(text)) {
    checkerError.textContent = "Unreadable gibberish detected. Please paste an actual message with real words.";
    checkerError.classList.remove("hidden");
    checkerResult.classList.add("hidden");
    return;
  }

  checkerError.classList.add("hidden");

  const lowerText = text.toLowerCase();
  let totalPoints = 0;
  const flags = [];

  // Loop through rules and check each word with includes()
  scamRules.forEach((rule) => {
    let matched = false;
    for (let i = 0; i < rule.words.length; i++) {
      if (lowerText.includes(rule.words[i])) {
        matched = true;
        break;
      }
    }
    if (matched) {
      totalPoints += rule.points;
      flags.push(rule.flag);
    }
  });

  // Assign Low (0-29), Medium (30-59), or High (60+) risk
  let level = "Low";
  let boxClass = "risk-low";
  if (totalPoints >= 60) {
    level = "High";
    boxClass = "risk-high";
  } else if (totalPoints >= 30) {
    level = "Medium";
    boxClass = "risk-medium";
  }

  riskLevelEl.textContent = level;
  riskScoreEl.textContent = totalPoints;
  checkerResult.className = `result-box ${boxClass}`;

  // Show matched flags list
  matchedFlagsEl.innerHTML = "";
  if (flags.length === 0) {
    matchedFlagsEl.innerHTML = "<li>No common scam keywords found. Still verify the sender through official channels.</li>";
  } else {
    flags.forEach((flag) => {
      const li = document.createElement("li");
      li.textContent = flag;
      matchedFlagsEl.appendChild(li);
    });
  }

  checkerResult.classList.remove("hidden");
}

checkBtn.addEventListener("click", checkMessage);

sampleBtn.addEventListener("click", () => {
  messageInput.value = "Urgent: You are selected for guaranteed remote internship! Pay Rs. 1,499 registration fee tonight and enter UPI PIN at bit.ly/intern-offer.";
  checkerError.classList.add("hidden");
  checkMessage();
});

clearBtn.addEventListener("click", () => {
  messageInput.value = "";
  checkerError.classList.add("hidden");
  checkerResult.classList.add("hidden");
});

// 2. "Scam or Legit?" Quiz Game (10 fictional messages)
const quizMessages = [
  { text: "Pay Rs. 1,499 registration fee today for a guaranteed remote internship.", isScam: true, explanation: "Real internships never charge registration fees." },
  { text: "CSE Lab viva timetable is now posted on the official college LMS.", isScam: false, explanation: "Official LMS notices with no payment links are normal." },
  { text: "Scan this QR code and enter your UPI PIN to receive Rs. 2,000 hostel refund.", isScam: true, explanation: "You never enter a UPI PIN to receive money." },
  { text: "Dance Club auditions tomorrow at 5 PM in Audi-2. Free entry for students.", isScam: false, explanation: "Free on-campus club events are safe." },
  { text: "Rs. 25,000 scholarship approved! Reply with your bank OTP immediately.", isScam: true, explanation: "Scholarship offices never ask for your OTP." },
  { text: "Library reminder: Return overdue textbooks by Friday to avoid late fine.", isScam: false, explanation: "Standard library reminders do not ask for OTP or UPI links." },
  { text: "Congratulations! You won a free tablet. Click bit.ly/claim and pay Rs. 199.", isScam: true, explanation: "Free prizes asking for shipping fees are classic scams." },
  { text: "Placement Cell invites final-year students to a resume workshop in Hall B.", isScam: false, explanation: "In-person campus workshops without fee links are genuine." },
  { text: "Urgent notice from dean123@gmail.com: Pay Rs. 850 hall-ticket fee tonight.", isScam: true, explanation: "Official notices do not come from personal Gmail accounts." },
  { text: "Buyer says: Approve my Rs. 600 UPI collect request with PIN to get paid.", isScam: true, explanation: "Approving a collect request deducts money from your account." }
];

let index = 0;
let score = 0;
let streak = 0;
let answered = false;

const progressEl = document.getElementById("game-progress");
const scoreEl = document.getElementById("game-score");
const streakEl = document.getElementById("game-streak");
const playArea = document.getElementById("game-play-area");
const gameMsgEl = document.getElementById("game-message");
const feedbackBox = document.getElementById("game-feedback");
const feedbackStatus = document.getElementById("feedback-status");
const feedbackExp = document.getElementById("feedback-explanation");
const summaryBox = document.getElementById("game-summary");
const finalScoreEl = document.getElementById("final-score-text");

function showQuestion() {
  answered = false;
  gameMsgEl.textContent = quizMessages[index].text;
  feedbackBox.classList.add("hidden");
  progressEl.textContent = `Question ${index + 1} / ${quizMessages.length}`;
  scoreEl.textContent = `Score: ${score}`;
  streakEl.textContent = `Streak: ${streak}`;
}

function checkAnswer(userSaidScam) {
  if (answered) return;
  answered = true;

  const item = quizMessages[index];
  if (userSaidScam === item.isScam) {
    score += 1;
    streak += 1;
    feedbackBox.className = "result-box risk-low";
    feedbackStatus.textContent = "Correct!";
  } else {
    streak = 0;
    feedbackBox.className = "result-box risk-high";
    feedbackStatus.textContent = "Wrong!";
  }

  feedbackExp.textContent = item.explanation;
  scoreEl.textContent = `Score: ${score}`;
  streakEl.textContent = `Streak: ${streak}`;
  feedbackBox.classList.remove("hidden");
}

document.getElementById("btn-scam").addEventListener("click", () => checkAnswer(true));
document.getElementById("btn-legit").addEventListener("click", () => checkAnswer(false));

document.getElementById("btn-next").addEventListener("click", () => {
  index += 1;
  if (index < quizMessages.length) {
    showQuestion();
  } else {
    playArea.classList.add("hidden");
    summaryBox.classList.remove("hidden");
    finalScoreEl.textContent = `Quiz complete! Final score: ${score} / ${quizMessages.length}`;
  }
});

document.getElementById("btn-restart").addEventListener("click", () => {
  index = 0;
  score = 0;
  streak = 0;
  summaryBox.classList.add("hidden");
  playArea.classList.remove("hidden");
  showQuestion();
});

showQuestion();
