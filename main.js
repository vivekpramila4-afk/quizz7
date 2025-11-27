// main.js

function normalize(str) {
  return str
    .toString()
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "");
}

function createRiddleElement(riddle) {
  const wrapper = document.createElement("div");
  wrapper.className = "riddle";

  const textDiv = document.createElement("div");
  textDiv.className = "riddle-text";

  const p = document.createElement("p");
  const prefix = `${riddle.id}. `;
  p.textContent = prefix + riddle.text;
  textDiv.appendChild(p);

  const answerDiv = document.createElement("div");
  answerDiv.className = "answer-input";

  const label = document.createElement("label");
  label.textContent = "Your answer: ";

  const input = document.createElement("input");
  input.type = "text";
  input.name = `answer-${riddle.section || "q"}-${riddle.id}`;
  input.placeholder = "Type here";

  // store metadata and correct answer
  input.dataset.correct = riddle.correctAnswer;
  input.dataset.section = riddle.section || "";
  input.dataset.questionId = riddle.id;

  label.appendChild(input);
  answerDiv.appendChild(label);
  textDiv.appendChild(answerDiv);

  const imgDiv = document.createElement("div");
  imgDiv.className = "riddle-image";

  if (riddle.image) {
    const img = document.createElement("img");
    img.src = riddle.image;
    img.alt = "Riddle image " + riddle.id;
    imgDiv.appendChild(img);
  }

  wrapper.appendChild(textDiv);
  wrapper.appendChild(imgDiv);

  return wrapper;
}

function createCodeElement(item) {
  const div = document.createElement("div");
  div.className = "code-item";

  const imgDiv = document.createElement("div");
  imgDiv.className = "code-image";

  if (item.image) {
    const img = document.createElement("img");
    img.src = item.image;
    img.alt = "Code challenge " + item.id;
    imgDiv.appendChild(img);
  }

  const code = document.createElement("p");
  code.textContent = `${item.id}) ${item.text}`;

  const hint = document.createElement("p");
  hint.className = "code-hint";
  hint.textContent = item.hint;

  const answerDiv = document.createElement("div");
  answerDiv.className = "answer-input answer-input-code";

  const label = document.createElement("label");
  label.textContent = "Decoded word: ";

  const input = document.createElement("input");
  input.type = "text";
  input.name = `code-${item.id}`;
  input.placeholder = "Write the word in CAPITALS";

  input.dataset.correct = item.correctAnswer;
  input.dataset.section = "code";
  input.dataset.questionId = item.id;

  label.appendChild(input);
  answerDiv.appendChild(label);

  div.appendChild(imgDiv);
  div.appendChild(code);
  div.appendChild(hint);
  div.appendChild(answerDiv);

  return div;
}

function renderSection() {
  const historyContainer = document.getElementById("history-container");
  const geographyContainer = document.getElementById("geography-container");
  const civicsContainer = document.getElementById("civics-container");
  const codeContainer = document.getElementById("code-container");
  const logicContainer = document.getElementById("logic-container");

  quizData.history.forEach(r => {
    r.section = "history";
    historyContainer.appendChild(createRiddleElement(r));
  });

  quizData.geography.forEach(r => {
    r.section = "geography";
    geographyContainer.appendChild(createRiddleElement(r));
  });

  quizData.civics.forEach(r => {
    r.section = "civics";
    civicsContainer.appendChild(createRiddleElement(r));
  });

  quizData.code.forEach(item => {
    codeContainer.appendChild(createCodeElement(item));
  });

  quizData.logic.forEach(r => {
    r.section = "logic";
    logicContainer.appendChild(createRiddleElement(r));
  });
}

function checkAnswers() {
  const inputs = document.querySelectorAll(".answer-input input");
  let correctCount = 0;
  let total = 0;

  inputs.forEach(input => {
    const user = normalize(input.value);
    const correct = normalize(input.dataset.correct || "");
    if (!correct) return;
    total += 1;

    if (user && user === correct) {
      input.classList.remove("incorrect");
      input.classList.add("correct");
      correctCount += 1;
    } else {
      input.classList.remove("correct");
      input.classList.add("incorrect");
    }
  });

  const scoreOutput = document.getElementById("score-output");
  if (scoreOutput) {
    scoreOutput.textContent = `Score: ${correctCount} / ${total}`;
  }
  return { correctCount, total };
}

// store submission in localStorage "database"
function storeSubmission() {
  const nameField = document.getElementById("student-name");
  const classField = document.getElementById("student-class");

  const studentName = nameField ? nameField.value.trim() : "";
  const studentClass = classField ? classField.value.trim() : "";

  const { correctCount, total } = checkAnswers();

  const inputs = document.querySelectorAll(".answer-input input");
  const answers = [];

  inputs.forEach(input => {
    answers.push({
      section: input.dataset.section || "",
      questionId: input.dataset.questionId || "",
      userAnswer: input.value.trim(),
      correctAnswer: input.dataset.correct || "",
      isCorrect:
        normalize(input.value) === normalize(input.dataset.correct || "")
    });
  });

  const submission = {
    studentName,
    studentClass,
    timestamp: new Date().toISOString(),
    score: {
      correct: correctCount,
      total: total
    },
    answers
  };

  const key = "quizSubmissions";
  const existing = JSON.parse(localStorage.getItem(key) || "[]");
  existing.push(submission);
  localStorage.setItem(key, JSON.stringify(existing));
}

function handleSubmitAndClose() {
  storeSubmission();

  // try to close the page (works best if opened via script/window.open)
  try {
    window.close();
  } catch (e) {
    // fallback: at least notify the user
    alert("Your answers have been submitted. You can close this tab now.");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  renderSection();

  const checkBtn = document.getElementById("check-btn");
  if (checkBtn) {
    checkBtn.addEventListener("click", checkAnswers);
  }

  const submitBtn = document.getElementById("submit-btn");
  if (submitBtn) {
    submitBtn.addEventListener("click", handleSubmitAndClose);
  }
});
