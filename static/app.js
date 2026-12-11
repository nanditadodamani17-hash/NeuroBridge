
/* ============================================================
   NEUROBRIDGE - COMPLETE APPLICATION JAVASCRIPT
   Matched with the supplied index.html and Flask API
============================================================ */


/* ============================================================
   1. GLOBAL VARIABLES
============================================================ */

let sentenceWords = [];

let progressChart = null;
let trendChart = null;

let cameraStream = null;
let capturedImageBlob = null;
let previewObjectURL = null;

let currentQuiz = [];
let currentQuestion = 0;
let quizScore = 0;
let selectedQuizTopic = "";

let routineSubmitting = false;

const API_BASE = "";

const QUIZ_DATA = {
    Colors: [
        { question: "Which one is Red?", options: ["🔴 Red", "🔵 Blue", "🟢 Green"], answer: "🔴 Red" },
        { question: "Which one is Blue?", options: ["🟡 Yellow", "🔵 Blue", "🔴 Red"], answer: "🔵 Blue" },
        { question: "Which one is Green?", options: ["🟢 Green", "🟣 Purple", "🟠 Orange"], answer: "🟢 Green" },
        { question: "Which one is Yellow?", options: ["⚫ Black", "🟡 Yellow", "⚪ White"], answer: "🟡 Yellow" },
        { question: "Which one is Purple?", options: ["🟣 Purple", "🔴 Red", "🟢 Green"], answer: "🟣 Purple" }
    ],

    Shapes: [
        { question: "Which is a Circle?", options: ["⚪ Circle", "🔺 Triangle", "🟦 Square"], answer: "⚪ Circle" },
        { question: "Which is a Triangle?", options: ["🟠 Circle", "🔺 Triangle", "🟩 Square"], answer: "🔺 Triangle" },
        { question: "Which is a Square?", options: ["🟦 Square", "⭐ Star", "🔴 Circle"], answer: "🟦 Square" },
        { question: "Which is a Star?", options: ["❤️ Heart", "⭐ Star", "🔷 Diamond"], answer: "⭐ Star" }
    ],

    Numbers: [
        { question: "What is 1 + 1?", options: ["1", "2", "3"], answer: "2" },
        { question: "What is 2 + 2?", options: ["3", "4", "5"], answer: "4" },
        { question: "What number comes after 4?", options: ["3", "5", "6"], answer: "5" },
        { question: "How many fingers are on one hand?", options: ["3", "5", "10"], answer: "5" },
        { question: "What is 3 + 2?", options: ["4", "5", "6"], answer: "5" }
    ],

    Animals: [
        { question: "Which animal says Meow?", options: ["🐶 Dog", "🐱 Cat", "🐮 Cow"], answer: "🐱 Cat" },
        { question: "Which is the largest land animal?", options: ["🐘 Elephant", "🐰 Rabbit", "🐱 Cat"], answer: "🐘 Elephant" },
        { question: "Which animal gives us milk?", options: ["🐮 Cow", "🦁 Lion", "🐯 Tiger"], answer: "🐮 Cow" },
        { question: "Which animal is called the king of the jungle?", options: ["🐘 Elephant", "🦁 Lion", "🐵 Monkey"], answer: "🦁 Lion" }
    ],

    Fruits: [
        { question: "Which fruit is red?", options: ["🍎 Apple", "🍌 Banana", "🥥 Coconut"], answer: "🍎 Apple" },
        { question: "Which fruit is yellow?", options: ["🍇 Grapes", "🍌 Banana", "🍓 Strawberry"], answer: "🍌 Banana" },
        { question: "Which fruit is orange?", options: ["🍊 Orange", "🍎 Apple", "🍐 Pear"], answer: "🍊 Orange" },
        { question: "Which fruit is known for having many seeds?", options: ["🍉 Watermelon", "🍌 Banana", "🥭 Mango"], answer: "🍉 Watermelon" }
    ],

    Alphabets: [
        { question: "Which letter comes after A?", options: ["B", "C", "D"], answer: "B" },
        { question: "Which letter comes after C?", options: ["D", "E", "F"], answer: "D" },
        { question: "Which letter starts Apple?", options: ["A", "B", "C"], answer: "A" },
        { question: "Which letter starts Ball?", options: ["A", "B", "D"], answer: "B" }
    ]
};


/* ============================================================
   2. COMMON HELPERS
============================================================ */

function getElement(id) {
    return document.getElementById(id);
}

function setText(id, value) {
    const element = getElement(id);

    if (element) {
        element.textContent = value;
    }
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

async function api(endpoint, options = {}) {
    const config = {
        credentials: "same-origin",
        ...options,
        headers: {
            ...(options.headers || {})
        }
    };

    if (options.body && !(options.body instanceof FormData)) {
        config.headers["Content-Type"] = "application/json";
    }

    const response = await fetch(API_BASE + endpoint, config);

    let data;

    try {
        data = await response.json();
    } catch {
        throw new Error("The server returned an invalid response.");
    }

    if (!response.ok || data.success === false) {
        throw new Error(data.message || `Request failed (${response.status}).`);
    }

    return data;
}

function showMessage(elementId, message, isError = false) {
    const element = getElement(elementId);

    if (!element) return;

    element.textContent = message;
    element.style.color = isError ? "#d93025" : "#25834a";
}


/* ============================================================
   3. DASHBOARD NAVIGATION - IMPORTANT FIX
============================================================ */

function showPage(pageId) {
    const pages = document.querySelectorAll(".page, .page-section");

    pages.forEach(page => {
        page.classList.remove("active");
        page.style.display = "none";
    });

    const selectedPage = getElement(pageId);

    if (!selectedPage) {
        console.error("NeuroBridge: dashboard not found:", pageId);
        return;
    }

    selectedPage.classList.add("active");
    selectedPage.style.display = "block";

    document.querySelectorAll(".nav-btn").forEach(button => {
        button.classList.remove("active");
    });

    const activeButton = document.querySelector(
        `.nav-btn[data-page="${pageId}"]`
    );

    if (activeButton) {
        activeButton.classList.add("active");
    }

    if (pageId !== "image-recognition") {
        stopCamera();
    }

    if (pageId === "home") {
        loadCurrentUser();
    }

    if (pageId === "learning") {
        loadRecommendations();
    }

    if (pageId === "routine") {
        loadRoutine();
    }

    if (pageId === "progress") {
        loadProgress();
    }

    if (pageId === "parent") {
        loadChildren();
    }

    window.scrollTo({
        top: 0,
        behavior: document.body.classList.contains("reduce-motion")
            ? "auto"
            : "smooth"
    });
}

function initializeNavigation() {
    document.querySelectorAll(".nav-btn").forEach(button => {
        button.addEventListener("click", () => {
            const pageId = button.dataset.page;

            if (pageId) {
                showPage(pageId);
            }
        });
    });

    document.querySelectorAll(".feature-card").forEach(card => {
        card.addEventListener("keydown", event => {
            if (event.key === "Enter" || event.key === " ") {
                const onclick = card.getAttribute("onclick");

                if (onclick) {
                    const match = onclick.match(/showPage\(['"]([^'"]+)['"]\)/);

                    if (match) {
                        event.preventDefault();
                        showPage(match[1]);
                    }
                }
            }
        });
    });
}


/* ============================================================
   4. USER INFORMATION
============================================================ */

async function loadCurrentUser() {
    try {
        const data = await api("/api/user");

        const user = data.user || data;

        if (user.name) {
            document.querySelectorAll(".top-right span:first-child").forEach(
                element => {
                    element.textContent = `Welcome, ${user.name}`;
                }
            );
        }
    } catch (error) {
        console.warn("User information:", error.message);
    }
}


/* ============================================================
   5. ACCESSIBILITY
============================================================ */

function toggleLargeText() {
    document.body.classList.toggle("large-text");

    const enabled = document.body.classList.contains("large-text");

    localStorage.setItem("neurobridge-large-text", enabled ? "true" : "false");
}

function toggleReducedMotion() {
    document.body.classList.toggle("reduce-motion");

    const enabled = document.body.classList.contains("reduce-motion");

    localStorage.setItem("neurobridge-reduced-motion", enabled ? "true" : "false");
}

function restoreAccessibility() {
    if (localStorage.getItem("neurobridge-large-text") === "true") {
        document.body.classList.add("large-text");
    }

    if (localStorage.getItem("neurobridge-reduced-motion") === "true") {
        document.body.classList.add("reduce-motion");
    }
}


/* ============================================================
   6. AAC COMMUNICATION BOARD
============================================================ */

function addWord(word) {
    sentenceWords.push(word);

    updateSentence();

    document.querySelectorAll(".aac-card").forEach(card => {
        card.classList.toggle(
            "selected",
            card.dataset.word === word
        );
    });

    displayCommunicationScene(word);
}

function updateSentence() {
    const sentence = getElement("sentence");

    if (!sentence) return;

    if (sentenceWords.length === 0) {
        sentence.textContent = "Your sentence will appear here.";
        return;
    }

    sentence.textContent = sentenceWords.join(" ");
}

function clearSentence() {
    sentenceWords = [];

    updateSentence();

    document.querySelectorAll(".aac-card").forEach(card => {
        card.classList.remove("selected");
    });
}

function speakSentence() {
    if (sentenceWords.length === 0) {
        alert("Please select some pictures first.");
        return;
    }

    speakTextValue(sentenceWords.join(" "));
}

async function saveSentence() {
    if (sentenceWords.length === 0) {
        alert("Please build a sentence first.");
        return;
    }

    const sentence = sentenceWords.join(" ");

    try {
        await api("/api/communication", {
            method: "POST",
            body: JSON.stringify({
                message: sentence
            })
        });

        alert("Your sentence was saved successfully!");
    } catch (error) {
        alert("Unable to save sentence: " + error.message);
    }
}


/* ============================================================
   7. COMMUNICATION ANIMATED SCENES
============================================================ */

function displayCommunicationScene(word) {
    const title = getElement("sceneTitle");
    const description = getElement("sceneDescription");
    const main = getElement("sceneMainEmoji");
    const stage = getElement("sceneStage");

    setText("sceneWord", word);
    setText("sceneCaption", `You selected ${word}.`);

    setText("sceneStatus", "Picture selected");

    if (title) {
        title.textContent = `🌈 ${word}`;
    }

    if (description) {
        description.textContent = `This picture represents ${word}.`;
    }

    if (!main || !stage) return;

    const scenes = {
        I: "🙋",
        Want: "👉",
        Yes: "👍",
        No: "🙅",
        Please: "🙏",
        "Thank you": "💖",
        Help: "🆘",
        More: "➕",
        Water: "💧",
        Milk: "🥛",
        Juice: "🧃",
        Apple: "🍎",
        Banana: "🍌",
        Bread: "🍞",
        Rice: "🍚",
        Food: "🍱",
        Snack: "🍪",
        dinner: "🍲",
        Breakfast: "🍳",
        Tea: "🍵",
        Coffee: "☕",
        IceCream: "🍦",
        Chocolate: "🍫",
        Sweets: "🍬",
        "Finished eating": "🍽️",
        Mom: "👩",
        Dad: "👨",
        Teacher: "👩‍🏫",
        Friend: "🧒",
        Doctor: "🧑‍⚕️",
        Grandma: "👵",
        Grandpa: "👴",
        Baby: "👶",
        Play: "🧸",
        Sleep: "😴",
        Rest: "🛏️",
        Toilet: "🚻",
        "Wash hands": "🧼",
        "Brush teeth": "🪥",
        Read: "📖",
        Draw: "🎨",
        Music: "🎵",
        Outside: "🌳",
        "Go home": "🏠",
        Stop: "✋",
        Wait: "⏳",
        Break: "🧘",
        Finished: "✅"
    };

    main.textContent = scenes[word] || "🌈";

    stage.querySelectorAll(".scene-secondary, .scene-person, .scene-action, .scene-water, .scene-food").forEach(
        element => element.remove()
    );

    if (word === "Water") {
        const water = document.createElement("div");

        water.className = "scene-water";
        water.innerHTML = `
            <div class="water-pitcher">🫗</div>
            <div class="water-glass">
                <div class="water-fill"></div>
                <div class="water-bubble"></div>
                <div class="water-bubble b2"></div>
            </div>
        `;

        stage.appendChild(water);
        main.style.display = "none";
    } else {
        main.style.display = "block";
    }
}


/* ============================================================
   8. VOICE COMMUNICATION
============================================================ */

function speakTextValue(text) {
    if (!("speechSynthesis" in window)) {
        alert("Speech is not supported by this browser.");
        return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);

    utterance.lang = "en-IN";
    utterance.rate = 0.85;
    utterance.pitch = 1;

    window.speechSynthesis.speak(utterance);
}

function speakText() {
    const text = getElement("voiceText")?.value.trim();

    if (!text) {
        alert("Please enter some text first.");
        return;
    }

    speakTextValue(text);
}

function startSpeechRecognition() {
    const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
        setText("speechStatus", "Speech recognition is not supported in this browser.");
        return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = "en-IN";
    recognition.continuous = false;
    recognition.interimResults = false;

    setText("speechStatus", "Listening...");

    recognition.onresult = event => {
        const result = event.results[0][0].transcript;

        const voiceText = getElement("voiceText");

        if (voiceText) {
            voiceText.value = result;
        }

        setText("speechStatus", "Speech converted successfully.");
    };

    recognition.onerror = event => {
        setText("speechStatus", "Speech recognition error: " + event.error);
    };

    recognition.onend = () => {
        if (getElement("speechStatus")?.textContent === "Listening...") {
            setText("speechStatus", "Listening stopped.");
        }
    };

    recognition.start();
}


/* ============================================================
   9. LEARNING QUIZZES
============================================================ */

function startQuiz(topic) {
    if (!QUIZ_DATA[topic]) {
        alert("This topic is not available.");
        return;
    }

    selectedQuizTopic = topic;
    currentQuiz = [...QUIZ_DATA[topic]];
    currentQuestion = 0;
    quizScore = 0;

    setText("quizTitle", `🌟 ${topic} Quiz`);

    const options = getElement("quizOptions");

    if (options) {
        options.innerHTML = "";
    }

    setText("quizFeedback", "");

    const nextButton = getElement("nextQuestion");

    if (nextButton) {
        nextButton.hidden = true;
    }

    displayQuizQuestion();

    getElement("quizPanel")?.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

function displayQuizQuestion() {
    if (!currentQuiz.length) return;

    const question = currentQuiz[currentQuestion];

    setText(
        "quizQuestion",
        `Question ${currentQuestion + 1} of ${currentQuiz.length}: ${question.question}`
    );

    setText("quizFeedback", "");

    const optionsContainer = getElement("quizOptions");

    if (!optionsContainer) return;

    optionsContainer.innerHTML = "";

    const nextButton = getElement("nextQuestion");

    if (nextButton) {
        nextButton.hidden = true;
    }

    question.options.forEach(option => {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "quiz-option";
        button.textContent = option;

        button.addEventListener("click", () => {
            checkQuizAnswer(option, button);
        });

        optionsContainer.appendChild(button);
    });
}

function checkQuizAnswer(answer, selectedButton) {
    const question = currentQuiz[currentQuestion];

    const buttons = document.querySelectorAll("#quizOptions button");

    buttons.forEach(button => {
        button.disabled = true;

        if (button.textContent === question.answer) {
            button.classList.add("correct");
        }
    });

    if (answer === question.answer) {
        quizScore++;

        selectedButton.classList.add("correct");

        setText("quizFeedback", "🎉 Excellent! Correct answer!");
    } else {
        selectedButton.classList.add("incorrect");

        setText(
            "quizFeedback",
            `Good try! The correct answer is ${question.answer}.`
        );
    }

    const nextButton = getElement("nextQuestion");

    if (nextButton) {
        nextButton.hidden = false;

        nextButton.textContent =
            currentQuestion === currentQuiz.length - 1
                ? "Finish Quiz"
                : "Next Question →";
    }
}

async function nextQuizQuestion() {
    if (currentQuestion < currentQuiz.length - 1) {
        currentQuestion++;
        displayQuizQuestion();
    } else {
        await finishQuiz();
    }
}

async function finishQuiz() {
    const total = currentQuiz.length;
    const percentage = total
        ? Math.round((quizScore / total) * 100)
        : 0;

    setText(
        "quizQuestion",
        `You scored ${quizScore} out of ${total}.`
    );

    setText(
        "quizFeedback",
        `Your accuracy: ${percentage}%`
    );

    const options = getElement("quizOptions");

    if (options) {
        options.innerHTML = "";
    }

    const nextButton = getElement("nextQuestion");

    if (nextButton) {
        nextButton.hidden = true;
    }

    try {
        await api("/api/quiz", {
            method: "POST",
            body: JSON.stringify({
                topic: selectedQuizTopic,
                score: quizScore,
                total: total,
                accuracy: percentage
            })
        });

        setText(
            "quizFeedback",
            `🎉 Quiz completed! Your score is ${quizScore}/${total} (${percentage}%). Progress saved.`
        );
    } catch (error) {
        console.error("Quiz saving error:", error.message);

        setText(
            "quizFeedback",
            `Quiz completed! Your score is ${quizScore}/${total} (${percentage}%). Progress could not be saved.`
        );
    }

    loadProgress();
}


/* ============================================================
   10. AI LEARNING RECOMMENDATIONS
============================================================ */

async function loadRecommendations() {
    const container = getElement("recommendations");

    if (!container) return;

    try {
        container.textContent = "Loading recommendations...";

        const data = await api("/api/recommendations");

        const recommendations =
            data.recommendations ||
            data.items ||
            [];

        if (!recommendations.length) {
            container.textContent =
                data.message || "Complete learning activities to receive recommendations.";

            return;
        }

        container.innerHTML = "";

        recommendations.forEach(item => {
            const card = document.createElement("div");

            card.className = "recommendation-card";

            const title = item.title || item.topic || "Learning activity";
            const description =
                item.description ||
                item.recommendation ||
                item.message ||
                "";

            card.innerHTML = `
                <h3>${escapeHTML(title)}</h3>
                <p>${escapeHTML(description)}</p>
            `;

            container.appendChild(card);
        });
    } catch (error) {
        container.textContent =
            "Unable to load recommendations: " + error.message;
    }
}


/* ============================================================
   11. EMOTION TRACKING
============================================================ */

async function selectEmotion(emotion) {
    const messages = {
        Happy: "😊 That's wonderful! Keep smiling!",
        Sad: "💙 It's okay to feel sad. You are not alone.",
        Angry: "🌿 Take a deep breath. You can take your time.",
        Scared: "🤗 You are safe. You can ask someone for help.",
        Tired: "😴 It may be time to take some rest.",
        Calm: "😌 Wonderful! Enjoy this peaceful moment.",
        Excited: "🤩 That's exciting! Keep enjoying your day.",
        Confused: "💡 It's okay to ask questions and learn slowly."
    };

    setText(
        "emotionMessage",
        messages[emotion] || "Your feelings matter ❤️"
    );

    try {
        await api("/api/emotion", {
            method: "POST",
            body: JSON.stringify({
                emotion: emotion
            })
        });

        setText(
            "emotionMessage",
            messages[emotion] + " Your feeling has been recorded."
        );
    } catch (error) {
        setText(
            "emotionMessage",
            messages[emotion] + " Unable to save this record."
        );

        console.error("Emotion error:", error.message);
    }
}


/* ============================================================
   12. IMAGE PREVIEW
============================================================ */

function clearImagePreview() {
    const preview = getElement("imagePreview");

    if (preview) {
        preview.innerHTML = "";
    }

    if (previewObjectURL) {
        URL.revokeObjectURL(previewObjectURL);
        previewObjectURL = null;
    }
}

function showImagePreview(blobOrFile) {
    clearImagePreview();

    if (!blobOrFile) return;

    previewObjectURL = URL.createObjectURL(blobOrFile);

    const preview = getElement("imagePreview");

    if (!preview) return;

    const image = document.createElement("img");

    image.src = previewObjectURL;
    image.alt = "Selected image preview";

    image.style.maxWidth = "100%";
    image.style.maxHeight = "350px";
    image.style.objectFit = "contain";
    image.style.borderRadius = "12px";

    preview.appendChild(image);
}

function validateImage(file) {
    if (!file) {
        throw new Error("Please select an image.");
    }

    const allowedTypes = [
        "image/png",
        "image/jpeg",
        "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
        throw new Error("Please upload a PNG, JPG, JPEG or WEBP image.");
    }

    if (file.size > 10 * 1024 * 1024) {
        throw new Error("Image size must be less than 10 MB.");
    }

    return true;
}


/* ============================================================
   13. IMAGE RECOGNITION - CAMERA
============================================================ */

async function startCamera() {
    const video = getElement("cameraPreview");

    if (!video) return;

    if (!navigator.mediaDevices?.getUserMedia) {
        alert("Camera access is not supported. Use HTTPS or localhost.");
        return;
    }

    stopCamera();

    try {
        cameraStream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: {
                    ideal: "environment"
                }
            },
            audio: false
        });

        if (!getElement("image-recognition")?.classList.contains("active")) {
            stopCamera();
            return;
        }

        video.srcObject = cameraStream;
        video.style.display = "block";

        await video.play();

        setText("recognitionResult", "Camera started. You can capture a photo.");
    } catch (error) {
        stopCamera();

        let message = "Unable to start the camera.";

        if (error.name === "NotAllowedError") {
            message = "Please allow camera permission in your browser.";
        } else if (error.name === "NotFoundError") {
            message = "No camera was found on this device.";
        } else if (error.name === "NotReadableError") {
            message = "The camera is being used by another application.";
        }

        setText("recognitionResult", message);

        console.error("Camera error:", error);
    }
}

function capturePhoto() {
    const video = getElement("cameraPreview");
    const canvas = getElement("cameraCanvas");

    if (!video || !canvas || !cameraStream) {
        alert("Please start the camera first.");
        return;
    }

    if (!video.videoWidth || !video.videoHeight) {
        alert("Camera is not ready yet. Please try again.");
        return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext("2d");

    context.drawImage(
        video,
        0,
        0,
        canvas.width,
        canvas.height
    );

    canvas.toBlob(blob => {
        if (!blob) {
            alert("Unable to capture the photo.");
            return;
        }

        capturedImageBlob = blob;

        showImagePreview(blob);

        stopCamera();

        setText("recognitionResult", "Photo captured successfully. Click Recognize Image.");
    }, "image/jpeg", 0.92);
}

function stopCamera() {
    if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
        cameraStream = null;
    }

    const video = getElement("cameraPreview");

    if (video) {
        video.pause();
        video.srcObject = null;
        video.style.display = "none";
    }
}

function retakePhoto() {
    capturedImageBlob = null;

    const input = getElement("imageInput");

    if (input) {
        input.value = "";
    }

    clearImagePreview();

    const result = getElement("recognitionResult");

    if (result) {
        result.innerHTML = "";
    }

    stopCamera();
}


/* ============================================================
   14. IMAGE RECOGNITION - UPLOAD AND PREDICTION
============================================================ */

async function recognizeImage() {
    const input = getElement("imageInput");

    const file = capturedImageBlob || input?.files?.[0];

    const resultContainer = getElement("recognitionResult");

    if (!resultContainer) return;

    try {
        validateImage(file);

        resultContainer.textContent = "🔍 Recognizing image... Please wait.";

        const formData = new FormData();

        formData.append("image", file, file.name || "camera-photo.jpg");

        const data = await api("/api/recognize", {
            method: "POST",
            body: formData
        });

        const predictions = data.predictions || [];

        if (!predictions.length) {
            resultContainer.textContent =
                data.message || "No objects were recognized.";

            return;
        }

        displayRecognitionResults(predictions);
    } catch (error) {
        resultContainer.textContent =
            "Image recognition error: " + error.message;

        console.error(error);
    }
}

function displayRecognitionResults(predictions) {
    const container = getElement("recognitionResult");

    if (!container) return;

    container.innerHTML = "";

    const heading = document.createElement("h3");

    heading.textContent = "🌟 Recognition Results";

    container.appendChild(heading);

    predictions.forEach((item, index) => {
        const card = document.createElement("div");

        card.className = "recognition-result-card";

        const label = document.createElement("h3");

        label.textContent =
            `${index + 1}. ${item.label || "Unknown object"}`;

        const confidence = document.createElement("p");

        const percentage = Number(item.confidence || 0);

        confidence.textContent =
            `Confidence: ${percentage.toFixed(2)}%`;

        card.appendChild(label);
        card.appendChild(confidence);

        container.appendChild(card);
    });

    const note = document.createElement("p");

    note.textContent =
        "Note: These are predictions from a general ImageNet-trained model. They may not always identify an object correctly.";

    container.appendChild(note);
}


/* ============================================================
   15. DAILY ROUTINE
============================================================ */

function setRoutineDate() {
    const element = getElement("routineDate");

    if (!element) return;

    element.textContent = new Date().toLocaleDateString("en-IN", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    });
}

function formatRoutineTime(value) {
    if (!value) return "Time not set";

    const parts = String(value).split(":");

    if (parts.length < 2) return value;

    let hours = Number(parts[0]);
    const minutes = parts[1];

    if (Number.isNaN(hours)) return value;

    const period = hours >= 12 ? "PM" : "AM";

    hours = hours % 12 || 12;

    return `${hours}:${minutes} ${period}`;
}

async function loadRoutine() {
    setRoutineDate();

    const list = getElement("routineList");

    if (!list) return;

    try {
        list.innerHTML = '<p class="routine-empty">Loading activities...</p>';

        const data = await api("/api/routine");

        const routines = data.routines || data.activities || [];

        displayRoutine(routines);
    } catch (error) {
        list.innerHTML = `
            <p class="routine-empty">
                Unable to load activities: ${escapeHTML(error.message)}
            </p>
        `;
    }
}

function displayRoutine(routines) {
    const list = getElement("routineList");

    if (!list) return;

    list.innerHTML = "";

    if (!routines.length) {
        list.innerHTML = '<p class="routine-empty">No activities added yet.</p>';
        updateRoutineSummary([]);
        return;
    }

    routines.sort((a, b) => {
        const timeA = a.time || a.routine_time || "00:00";
        const timeB = b.time || b.routine_time || "00:00";

        return timeA.localeCompare(timeB);
    });

    routines.forEach(item => {
        const card = document.createElement("div");

        card.className = "routine-item";

        const completed = Boolean(item.completed);

        const time = item.time || item.routine_time || "";

        card.innerHTML = `
            <div class="routine-item-content">
                <h3>${escapeHTML(item.title || item.activity || "Activity")}</h3>
                <p>${escapeHTML(item.description || "")}</p>
                <span>${escapeHTML(formatRoutineTime(time))}</span>
            </div>

            <div class="routine-item-actions">
                <button type="button" class="routine-complete-btn">
                    ${completed ? "Completed ✓" : "Mark Complete"}
                </button>

                <button type="button" class="routine-delete-btn">
                    Delete
                </button>
            </div>
        `;

        const completeButton = card.querySelector(".routine-complete-btn");

        completeButton.disabled = completed;

        completeButton.addEventListener("click", () => {
            updateRoutine(item.id, true);
        });

        card.querySelector(".routine-delete-btn").addEventListener(
            "click",
            () => deleteRoutine(item.id)
        );

        list.appendChild(card);
    });

    updateRoutineSummary(routines);
}

async function addRoutine(event) {
    event.preventDefault();

    if (routineSubmitting) return;

    const title = getElement("newActivity")?.value.trim();
    const description = getElement("routineDescription")?.value.trim();
    const time = getElement("routineTime")?.value;

    if (!title || !time) {
        showMessage("routineMessage", "Please enter an activity name and time.", true);
        return;
    }

    routineSubmitting = true;

    try {
        await api("/api/routine", {
            method: "POST",
            body: JSON.stringify({
                title,
                description,
                time
            })
        });

        getElement("routineForm")?.reset();

        showMessage("routineMessage", "Activity added successfully!");

        await loadRoutine();
    } catch (error) {
        showMessage(
            "routineMessage",
            "Unable to add activity: " + error.message,
            true
        );
    } finally {
        routineSubmitting = false;
    }
}

async function updateRoutine(id, completed) {
    if (!id) return;

    try {
        await api(`/api/routine/${id}`, {
            method: "PUT",
            body: JSON.stringify({
                completed
            })
        });

        await loadRoutine();
    } catch (error) {
        alert("Unable to update activity: " + error.message);
    }
}

async function deleteRoutine(id) {
    if (!id) return;

    if (!confirm("Are you sure you want to delete this activity?")) {
        return;
    }

    try {
        await api(`/api/routine/${id}`, {
            method: "DELETE"
        });

        await loadRoutine();
    } catch (error) {
        alert("Unable to delete activity: " + error.message);
    }
}

function updateRoutineSummary(routines) {
    const total = routines.length;

    const completed = routines.filter(
        item => Boolean(item.completed)
    ).length;

    const pending = total - completed;

    const percentage = total
        ? Math.round((completed / total) * 100)
        : 0;

    setText("routineCount", `${total} Activities`);
    setText("routinePercentage", `${percentage}%`);
    setText("routineCompleted", `${completed} Completed`);
    setText("routinePending", `${pending} Pending`);

    const bar = getElement("routineProgressBar");

    if (bar) {
        bar.style.width = `${percentage}%`;
    }

    setText("routineProgressText", `${percentage}%`);
    setText("routineProgressCompleted", `${completed} Completed`);
    setText("routineProgressPending", `${pending} Pending`);

    const progressFill = getElement("routineProgressFill");

    if (progressFill) {
        progressFill.style.width = `${percentage}%`;
    }
}


/* ============================================================
   16. PROGRESS DASHBOARD
============================================================ */

function getArray(data, keys) {
    for (const key of keys) {
        if (Array.isArray(data[key])) {
            return data[key];
        }
    }

    return [];
}

async function loadProgress() {
    try {
        const data = await api("/api/progress");

        const progress = getArray(data, [
            "progress",
            "recent_attempts",
            "history",
            "records",
            "attempts_history",
            "quiz_history"
        ]);

        const topics = getArray(data, [
            "topics",
            "topic_performance",
            "topic_data"
        ]);

        const emotions = getArray(data, [
            "emotions",
            "emotion_history"
        ]);

        const overall = data.overall || {};

        displayProgressStats(overall, progress);
        displayTopicChart(topics);
        displayTrendChart(progress);
        displayLearningInsights(topics);
        displayRecentActivity(progress);
        displayEmotionHistory(emotions);

        await updateProgressRoutine();
    } catch (error) {
        console.error("Progress loading error:", error.message);
    }
}

function displayProgressStats(overall, progress) {
    const attempts = Number(
        overall.attempts ??
        progress.length ??
        0
    );

    const correct = Number(
        overall.score ??
        overall.correct ??
        0
    );

    const total = Number(
        overall.total ??
        0
    );

    let accuracy = Number(overall.accuracy ?? 0);

    if (accuracy <= 1 && accuracy > 0) {
        accuracy *= 100;
    }

    if (!accuracy && total > 0) {
        accuracy = (correct / total) * 100;
    }

    setText("totalAttempts", attempts);
    setText("totalCorrect", correct);
    setText("overallAccuracy", `${Math.round(accuracy)}%`);

    const dates = [...new Set(
        progress.map(item => {
            const value = item.created_at || item.date || item.timestamp;

            if (!value) return null;

            return new Date(value).toDateString();
        }).filter(Boolean)
    )];

    setText("learningStreak", `${calculateLearningStreak(dates)} Days`);
}

function calculateLearningStreak(dateStrings) {
    if (!dateStrings.length) return 0;

    const uniqueDates = new Set(dateStrings);

    let streak = 0;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    let current = uniqueDates.has(today.toDateString())
        ? today
        : yesterday;

    while (uniqueDates.has(current.toDateString())) {
        streak++;

        current = new Date(current);
        current.setDate(current.getDate() - 1);
    }

    return streak;
}

function displayTopicChart(topics) {
    const canvas = getElement("progressChart");

    if (!canvas || typeof Chart === "undefined") return;

    const labels = topics.map(item => item.topic || item.name || "Topic");

    const values = topics.map(item => {
        let accuracy = Number(item.accuracy || 0);

        if (accuracy <= 1 && accuracy > 0) {
            accuracy *= 100;
        }

        if (!accuracy) {
            const score = Number(item.total_score ?? item.score ?? 0);
            const total = Number(item.total_questions ?? item.total ?? 0);

            if (total > 0) {
                accuracy = (score / total) * 100;
            }
        }

        return Math.round(accuracy);
    });

    if (progressChart) {
        progressChart.destroy();
    }

    progressChart = new Chart(canvas, {
        type: "bar",
        data: {
            labels,
            datasets: [{
                label: "Accuracy (%)",
                data: values,
                backgroundColor: [
                    "#8585ed",
                    "#67c6c4",
                    "#f5b66c",
                    "#ed8eb4",
                    "#8bb8ef",
                    "#a68be8"
                ],
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100
                }
            }
        }
    });
}

function displayTrendChart(progress) {
    const canvas = getElement("trendChart");

    if (!canvas || typeof Chart === "undefined") return;

    const recent = [...progress].slice(-10);

    const labels = recent.map((item, index) => {
        const date = item.created_at || item.date;

        return date
            ? new Date(date).toLocaleDateString()
            : `Attempt ${index + 1}`;
    });

    const values = recent.map(item => {
        const score = Number(item.score || 0);
        const total = Number(item.total || item.total_questions || 0);

        return total > 0
            ? Math.round((score / total) * 100)
            : 0;
    });

    if (trendChart) {
        trendChart.destroy();
    }

    trendChart = new Chart(canvas, {
        type: "line",
        data: {
            labels,
            datasets: [{
                label: "Quiz Accuracy (%)",
                data: values,
                borderColor: "#7979db",
                backgroundColor: "rgba(121,121,219,0.15)",
                fill: true,
                tension: 0.35
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100
                }
            }
        }
    });
}

function displayLearningInsights(topics) {
    const container = getElement("learningInsights");

    if (!container) return;

    if (!topics.length) {
        container.textContent =
            "Complete some learning activities to see your insights.";

        return;
    }

    const sorted = [...topics].map(item => {
        let accuracy = Number(item.accuracy || 0);

        if (accuracy <= 1 && accuracy > 0) {
            accuracy *= 100;
        }

        if (!accuracy) {
            const score = Number(item.total_score ?? item.score ?? 0);
            const total = Number(item.total_questions ?? item.total ?? 0);

            if (total) accuracy = score / total * 100;
        }

        return {
            topic: item.topic || item.name || "Topic",
            accuracy: Math.round(accuracy)
        };
    }).sort((a, b) => b.accuracy - a.accuracy);

    const strongest = sorted[0];
    const weakest = sorted[sorted.length - 1];

    container.innerHTML = `
        <p>🌟 Strongest topic: <strong>${escapeHTML(strongest.topic)}</strong> (${strongest.accuracy}%)</p>
        <p>📘 Topic to practise more: <strong>${escapeHTML(weakest.topic)}</strong> (${weakest.accuracy}%)</p>
    `;
}

function displayRecentActivity(progress) {
    const container = getElement("recentActivity");

    if (!container) return;

    container.innerHTML = "";

    if (!progress.length) {
        container.textContent = "No learning activity available yet.";
        return;
    }

    [...progress].reverse().slice(0, 10).forEach(item => {
        const row = document.createElement("div");

        row.className = "recent-activity-item";

        const topic = item.topic || "Learning activity";
        const score = item.score;
        const total = item.total || item.total_questions;

        const result =
            score != null && total != null
                ? ` — ${score}/${total}`
                : "";

        row.textContent = `${topic}${result}`;

        container.appendChild(row);
    });
}

function displayEmotionHistory(emotions) {
    const container = getElement("emotionHistory");

    if (!container) return;

    container.innerHTML = "";

    if (!emotions.length) {
        container.textContent = "No emotion records available.";
        return;
    }

    emotions.slice(0, 15).forEach(item => {
        const row = document.createElement("p");

        row.textContent =
            `${item.emotion || "Emotion"} — ${item.created_at || item.date || ""}`;

        container.appendChild(row);
    });
}

async function updateProgressRoutine() {
    try {
        const data = await api("/api/routine");

        const routines = data.routines || data.activities || [];

        updateRoutineSummary(routines);
    } catch (error) {
        console.warn("Routine progress:", error.message);
    }
}


/* ============================================================
   17. PARENT / TEACHER DASHBOARD
============================================================ */

async function loadChildren() {
    const container = getElement("childrenReports");

    if (!container) return;

    try {
        container.innerHTML = "<p>Loading child reports...</p>";

        const data = await api("/api/children");

        const children = data.children || [];

        displayChildren(children);
    } catch (error) {
        container.innerHTML = `
            <p>Unable to load reports: ${escapeHTML(error.message)}</p>
        `;
    }
}

function displayChildren(children) {
    const container = getElement("childrenReports");

    if (!container) return;

    container.innerHTML = "";

    if (!children.length) {
        container.textContent = "No child records are available yet.";
        return;
    }

    children.forEach(child => {
        const card = document.createElement("div");

        card.className = "child-report-card";

        card.innerHTML = `
            <h3>👧 ${escapeHTML(child.name || "Child")}</h3>
            <p>Total Attempts: ${Number(child.attempts || 0)}</p>
            <p>Accuracy: ${Number(child.accuracy || 0)}%</p>
            <p>Completed Activities: ${Number(child.completed || 0)}</p>
        `;

        container.appendChild(card);
    });
}


/* ============================================================
   18. EVENT INITIALIZATION
============================================================ */

function initializeRoutineForm() {
    const form = getElement("routineForm");

    if (!form) return;

    form.addEventListener("submit", addRoutine);
}

function initializeImageUpload() {
    const input = getElement("imageInput");

    if (!input) return;

    input.addEventListener("change", () => {
        capturedImageBlob = null;

        const file = input.files?.[0];

        if (!file) {
            clearImagePreview();
            return;
        }

        try {
            validateImage(file);
            showImagePreview(file);

            setText("recognitionResult", "Image selected. Click Recognize Image.");
        } catch (error) {
            input.value = "";
            clearImagePreview();

            setText("recognitionResult", error.message);
        }
    });
}

function initializeFeatureCards() {
    document.querySelectorAll(".feature-card").forEach(card => {
        card.setAttribute("tabindex", "0");
        card.setAttribute("role", "button");
    });
}

function initializeApplication() {
    initializeNavigation();

    initializeRoutineForm();

    initializeImageUpload();

    initializeFeatureCards();

    restoreAccessibility();

    setRoutineDate();

    loadCurrentUser();

    showPage("home");

    console.log("NeuroBridge application initialized successfully.");
}


/* ============================================================
   19. CLEANUP
============================================================ */

window.addEventListener("pagehide", () => {
    stopCamera();

    if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
    }

    if (previewObjectURL) {
        URL.revokeObjectURL(previewObjectURL);
        previewObjectURL = null;
    }
});


/* ============================================================
   20. START APPLICATION
============================================================ */

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeApplication);
} else {
    initializeApplication();
}
