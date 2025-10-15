// Quiz questions for grade 4 level
const questions = [
  {
    question: "What is 15 + 27?",
    options: ["32", "42", "38", "45"],
    correct: 1,
    explanation: "15 + 27 = 42",
  },
  {
    question: "Which of these is a proper noun?",
    options: ["city", "school", "Nairobi", "book"],
    correct: 2,
    explanation:
      "Nairobi is a proper noun because it's the name of a specific city.",
  },
  {
    question: "How many sides does a triangle have?",
    options: ["3", "4", "5", "6"],
    correct: 0,
    explanation: "A triangle has 3 sides.",
  },
  {
    question: "What is the capital city of Kenya?",
    options: ["Mombasa", "Kisumu", "Nakuru", "Nairobi"],
    correct: 3,
    explanation: "Nairobi is the capital city of Kenya.",
  },
  {
    question: "Which animal is known as the 'King of the Jungle'?",
    options: ["Elephant", "Lion", "Giraffe", "Hippo"],
    correct: 1,
    explanation: "The lion is often called the 'King of the Jungle'.",
  },
  {
    question: "What is 7 × 8?",
    options: ["48", "56", "64", "72"],
    correct: 1,
    explanation: "7 × 8 = 56",
  },
  {
    question: "Which of these is a source of light?",
    options: ["Moon", "Sun", "Cloud", "Mountain"],
    correct: 1,
    explanation: "The Sun is a natural source of light.",
  },
  {
    question: "What is the past tense of 'run'?",
    options: ["Running", "Runned", "Ran", "Runs"],
    correct: 2,
    explanation: "The past tense of 'run' is 'ran'.",
  },
  {
    question: "How many minutes are in an hour?",
    options: ["30", "60", "90", "100"],
    correct: 1,
    explanation: "There are 60 minutes in an hour.",
  },
  {
    question: "Which season comes after spring?",
    options: ["Winter", "Summer", "Autumn", "Monsoon"],
    correct: 1,
    explanation: "Summer comes after spring.",
  },
];

// Quiz state variables
let currentQuestionIndex = 0;
let score = 0;
let userAnswers = new Array(questions.length).fill(null);
const rewardPerQuestion = 50;
let quizTimeLimit = 600; // 10 minutes in seconds
let timeRemaining = quizTimeLimit;
let timerInterval;

// DOM elements
const questionsContainer = document.getElementById("questions-container");
const resultsContainer = document.getElementById("results-container");
const prevButton = document.getElementById("prev-btn");
const nextButton = document.getElementById("next-btn");
const submitButton = document.getElementById("submit-btn");
const restartButton = document.getElementById("restart-btn");
const progressBar = document.getElementById("progress");
const scoreElement = document.getElementById("score");
const earningsElement = document.getElementById("earnings");
const currentScoreElement = document.getElementById("current-score");
const currentEarningsElement = document.getElementById("current-earnings");
const questionsAnsweredElement = document.getElementById("questions-answered");
const notification = document.getElementById("notification");
const timeRemainingElement = document.getElementById("time-remaining");
const timerWarning = document.getElementById("timer-warning");

// Initialize the quiz
function initQuiz() {
  // Reset state
  currentQuestionIndex = 0;
  score = 0;
  userAnswers = new Array(questions.length).fill(null);
  timeRemaining = quizTimeLimit;

  // Start timer
  clearInterval(timerInterval);
  timerInterval = setInterval(updateTimer, 1000);
  updateTimerDisplay();

  // Generate all questions
  generateAllQuestions();

  // Update UI
  updateStats();
  updateProgressBar();

  // Show first question as active
  setActiveQuestion(0);

  // Hide warning initially
  timerWarning.classList.remove("show");
}

// Generate all questions in the container
function generateAllQuestions() {
  questionsContainer.innerHTML = "";

  questions.forEach((question, index) => {
    const questionElement = document.createElement("div");
    questionElement.classList.add("question-container");
    questionElement.id = `question-${index}`;

    questionElement.innerHTML = `
      <div class="question-number">Question ${index + 1} of ${
      questions.length
    }</div>
      <div class="question-text">${question.question}</div>
      <div class="options-container" id="options-${index}"></div>
      <div class="feedback" id="feedback-${index}"></div>
    `;

    questionsContainer.appendChild(questionElement);

    // Add options
    const optionsContainer = document.getElementById(`options-${index}`);
    question.options.forEach((option, optionIndex) => {
      const optionElement = document.createElement("div");
      optionElement.classList.add("option");
      optionElement.textContent = option;
      optionElement.addEventListener("click", () =>
        selectOption(index, optionIndex)
      );
      optionsContainer.appendChild(optionElement);
    });
  });
}

// Set active question and scroll to it
function setActiveQuestion(index) {
  // Remove active class from all questions
  document.querySelectorAll(".question-container").forEach((q) => {
    q.classList.remove("active");
  });

  // Add active class to current question
  const currentQuestionElement = document.getElementById(`question-${index}`);
  currentQuestionElement.classList.add("active");

  // Scroll to the question
  currentQuestionElement.scrollIntoView({
    behavior: "smooth",
    block: "center",
  });

  // Update navigation buttons
  updateNavigationButtons();
}

// Handle option selection
function selectOption(questionIndex, optionIndex) {
  // If already answered this question, don't allow changing
  if (userAnswers[questionIndex] !== null) return;

  userAnswers[questionIndex] = optionIndex;

  // Check if correct
  const isCorrect = optionIndex === questions[questionIndex].correct;
  if (isCorrect) {
    score++;
    showEarningNotification();
    createConfetti();
  }

  // Update UI
  updateQuestionUI(questionIndex);
  updateStats();
  updateProgressBar();

  // Auto-scroll to next question after a delay if not last question
  if (questionIndex < questions.length - 1) {
    setTimeout(() => {
      setActiveQuestion(questionIndex + 1);
    }, 1500);
  } else {
    // If last question, show submit button
    submitButton.style.display = "inline-block";
    nextButton.style.display = "none";
  }
}

// Update question UI after answer
function updateQuestionUI(questionIndex) {
  const question = questions[questionIndex];
  const optionsContainer = document.getElementById(`options-${questionIndex}`);
  const feedbackElement = document.getElementById(`feedback-${questionIndex}`);

  // Update options styling
  Array.from(optionsContainer.children).forEach((optionElement, index) => {
    optionElement.classList.remove("selected", "correct", "incorrect");

    if (index === userAnswers[questionIndex]) {
      optionElement.classList.add("selected");
    }

    if (index === question.correct) {
      optionElement.classList.add("correct");
    } else if (
      index === userAnswers[questionIndex] &&
      index !== question.correct
    ) {
      optionElement.classList.add("incorrect");
    }
  });

  // Show feedback
  if (userAnswers[questionIndex] !== null) {
    const isCorrect = userAnswers[questionIndex] === question.correct;

    if (isCorrect) {
      feedbackElement.innerHTML = `<div class="correct-answer"><i class="fas fa-check-circle"></i> Correct! ${question.explanation}</div>`;
    } else {
      feedbackElement.innerHTML = `<div class="incorrect-answer"><i class="fas fa-times-circle"></i> Incorrect. The correct answer is: ${
        question.options[question.correct]
      }. ${question.explanation}</div>`;
    }
  }
}

// Show earning notification
function showEarningNotification() {
  notification.classList.add("show");

  setTimeout(() => {
    notification.classList.remove("show");
  }, 3000);
}

// Create confetti effect
function createConfetti() {
  const celebrateContainer = document.getElementById("celebrate");
  celebrateContainer.innerHTML = "";

  for (let i = 0; i < 50; i++) {
    const confetti = document.createElement("div");
    confetti.classList.add("confetti");
    confetti.style.left = Math.random() * 100 + "vw";
    confetti.style.top = "-10px";
    confetti.style.backgroundColor = getRandomColor();
    confetti.style.transform = `rotate(${Math.random() * 360}deg)`;
    confetti.style.opacity = "1";

    celebrateContainer.appendChild(confetti);

    // Animate confetti
    const animation = confetti.animate(
      [
        { top: "-10px", opacity: 1 },
        { top: "100vh", opacity: 0 },
      ],
      {
        duration: 2000 + Math.random() * 2000,
        easing: "cubic-bezier(0.1, 0.8, 0.9, 0.2)",
      }
    );

    // Remove confetti after animation
    animation.onfinish = () => {
      confetti.remove();
    };
  }
}

// Get random color for confetti
function getRandomColor() {
  const colors = [
    "#ffcc00",
    "#ff9900",
    "#4caf50",
    "#2196f3",
    "#9c27b0",
    "#e91e63",
  ];
  return colors[Math.floor(Math.random() * colors.length)];
}

// Update stats display
function updateStats() {
  const answeredCount = userAnswers.filter((answer) => answer !== null).length;

  currentScoreElement.textContent = score;
  currentEarningsElement.textContent = `Ksh ${score * rewardPerQuestion}`;
  questionsAnsweredElement.textContent = `${answeredCount}/${questions.length}`;
}

// Update progress bar
function updateProgressBar() {
  const answeredCount = userAnswers.filter((answer) => answer !== null).length;
  const progress = (answeredCount / questions.length) * 100;
  progressBar.style.width = `${progress}%`;
}

// Update navigation buttons
function updateNavigationButtons() {
  prevButton.disabled = currentQuestionIndex === 0;

  if (currentQuestionIndex === questions.length - 1) {
    nextButton.style.display = "none";
    submitButton.style.display = "inline-block";
  } else {
    nextButton.style.display = "inline-block";
    submitButton.style.display = "none";
  }
}

// Navigate to next question
function nextQuestion() {
  if (currentQuestionIndex < questions.length - 1) {
    currentQuestionIndex++;
    setActiveQuestion(currentQuestionIndex);
  }
}

// Navigate to previous question
function prevQuestion() {
  if (currentQuestionIndex > 0) {
    currentQuestionIndex--;
    setActiveQuestion(currentQuestionIndex);
  }
}

// Update timer
function updateTimer() {
  if (timeRemaining > 0) {
    timeRemaining--;
    updateTimerDisplay();

    // Show warning when time is running out
    if (timeRemaining === 60) {
      timerWarning.classList.add("show");
    }

    // Add critical time styling
    if (timeRemaining <= 30) {
      timeRemainingElement.classList.add("time-critical");
    }
  } else {
    // Time's up - automatically submit the quiz
    clearInterval(timerInterval);
    submitQuiz();
  }
}

// Update timer display
function updateTimerDisplay() {
  const minutes = Math.floor(timeRemaining / 60);
  const seconds = timeRemaining % 60;
  timeRemainingElement.textContent = `${minutes}:${seconds
    .toString()
    .padStart(2, "0")}`;
}

// Submit the quiz and show results
function submitQuiz() {
  // Stop timer
  clearInterval(timerInterval);

  // Calculate final score if any questions unanswered
  for (let i = 0; i < questions.length; i++) {
    if (userAnswers[i] === null) {
      // Count as incorrect
      userAnswers[i] = -1;
    }
  }

  // Calculate earnings
  const totalEarnings = score * rewardPerQuestion;

  // Show SweetAlert with summary
  Swal.fire({
    title: "Quiz Submitted!",
    html: `
      <div style="text-align: left; margin: 20px 0;">
        <p><strong>Your Score:</strong> ${score}/${questions.length}</p>
        <p><strong>Correct Answers:</strong> ${score}</p>
        <p><strong>Total Earnings:</strong> Ksh ${totalEarnings}</p>
        <p><strong>Time Taken:</strong> ${formatTimeTaken()}</p>
      </div>
    `,
    icon: "success",
    confirmButtonText: "OK",
    confirmButtonColor: "#4a7bc8",
    customClass: {
      popup: "sweet-alert-popup",
    },
  }).then((result) => {
    if (result.isConfirmed) {
      // Redirect to thank you page
      window.location.href = "thank-you.html";
    }
  });
}

// Format time taken for display
function formatTimeTaken() {
  const timeTaken = quizTimeLimit - timeRemaining;
  const minutes = Math.floor(timeTaken / 60);
  const seconds = timeTaken % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

// Restart the quiz
function restartQuiz() {
  document.querySelector(".quiz-container").style.display = "block";
  resultsContainer.style.display = "none";
  initQuiz();
}

// Event listeners
nextButton.addEventListener("click", nextQuestion);
prevButton.addEventListener("click", prevQuestion);
submitButton.addEventListener("click", submitQuiz);
restartButton.addEventListener("click", restartQuiz);

// Initialize the quiz
initQuiz();
