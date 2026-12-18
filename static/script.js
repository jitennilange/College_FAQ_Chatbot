
const userInput = document.getElementById("userInput");
const chatBox = document.getElementById("chatBox");
const sendButton = document.getElementById("sendButton");

// Save Chat History

function saveChatMessage(role, message) {
    let history = JSON.parse(localStorage.getItem("chatHistory")) || [];

    history.push({
        role: role,
        message: message
    });

    localStorage.setItem("chatHistory", JSON.stringify(history));
}

// Load Chat History

function loadChatHistory() {
    const history = JSON.parse(localStorage.getItem("chatHistory")) || [];

    if (history.length === 0) return;

    chatBox.innerHTML = "";

    history.forEach(chat => {
        const messageDiv = document.createElement("div");

        messageDiv.className =
            chat.role === "user" ? "user-message" : "bot-message";

        if (chat.role === "bot") {
            const urlRegex = /(https?:\/\/[^\s)]+)/g;
            const parts = chat.message.split(urlRegex);

            parts.forEach(part => {
                if (urlRegex.test(part)) {
                    const link = document.createElement("a");
                    link.href = part.replace(/[.,!?]+$/, "");
                    link.textContent = link.href;
                    link.target = "_blank";
                    link.rel = "noopener noreferrer";
                    messageDiv.appendChild(link);
                } else {
                    messageDiv.appendChild(document.createTextNode(part));
                }
            });
        } else {
            messageDiv.textContent = chat.message;
        }

        chatBox.appendChild(messageDiv);
    });

    chatBox.scrollTop = chatBox.scrollHeight;
}

// Send message function
async function sendMessage() {

    const message = userInput.value.trim();

    if (message === "") {
        return;
    }

    // Display user message
    const userMessage = document.createElement("div");
    userMessage.className = "user-message";
    userMessage.textContent = message;

    chatBox.appendChild(userMessage);
    saveChatMessage("user", message);

    userInput.value = "";

    // Show loading message
    // Show typing animation

    const loadingMessage = document.createElement("div");

    loadingMessage.className = "bot-message typing-indicator";

    loadingMessage.innerHTML = `
        <span></span>
        <span></span>
        <span></span>
    `;

    chatBox.appendChild(loadingMessage);

    chatBox.scrollTop = chatBox.scrollHeight;
    sendButton.disabled = true;

    try {

        const response = await fetch("/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                message: message
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Something went wrong.");
        }

        // Display bot response
        loadingMessage.textContent = "";

    const urlRegex = /(https?:\/\/[^\s)]+)/g;
    const parts = data.response.split(urlRegex);

    parts.forEach(part => {
        saveChatMessage("bot", data.response);
        if (urlRegex.test(part)) {
            const link = document.createElement("a");
            link.href = part.replace(/[.,!?]+$/, "");
            link.textContent = link.href;
            link.target = "_blank";
            link.rel = "noopener noreferrer";

            loadingMessage.appendChild(link);
        } else {
            loadingMessage.appendChild(
                document.createTextNode(part)
            );
        }
    });

    } catch (error) {

        loadingMessage.textContent =
            "Sorry! Unable to connect to the chatbot.";

        console.error(error);

    } finally {

        sendButton.disabled = false;
        userInput.focus();
        chatBox.scrollTop = chatBox.scrollHeight;

    }
}

// Send message using Enter key
userInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        sendMessage();
    }

});


// Suggested Questions Function
function askQuestion(question) {
    userInput.value = question;
    sendMessage();
}

// Clear Chat Function

function clearChat() {
    // Clear messages from screen
    chatBox.innerHTML = `
        <div class="bot-message">
            Hello! Welcome to College FAQ Chatbot.
            How can I help you today?
        </div>
    `;

    // Delete saved chat history
    localStorage.removeItem("chatHistory");

    // Clear input field
    userInput.value = "";
    userInput.focus();
}

// Voice Input Function
function startVoiceInput() {

    const SpeechRecognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
        alert("Voice input is not supported in this browser. Please use Google Chrome.");
        return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = "en-IN";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = function () {
        document.getElementById("micButton").textContent = "🎙️ Listening...";
    };

    recognition.onresult = function (event) {
        const transcript = event.results[0][0].transcript;
        userInput.value = transcript;
    };

    recognition.onerror = function (event) {
        alert("Voice input error: " + event.error);
    };

    recognition.onend = function () {
        document.getElementById("micButton").textContent = "🎤";
    };

    recognition.start();
}

// Speak Last Answer Function
function speakLastAnswer() {

    const messages = document.querySelectorAll(".bot-message");

    if (messages.length === 0) {
        alert("No answer available to speak!");
        return;
    }

    const lastMessage = messages[messages.length - 1];
    const text = lastMessage.textContent.trim();

    if (!text || text === "Typing...") {
        alert("Please wait for the chatbot answer.");
        return;
    }

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(text);

    speech.lang = "en-IN";
    speech.rate = 1;
    speech.pitch = 1;

    window.speechSynthesis.speak(speech);
}

// Stop Speaking Function
function stopSpeaking() {
    window.speechSynthesis.cancel();
}

// FAQ Categories Data

const faqCategories = {

    admission: [
        "What is the admission process?",
        "How can I get admission to the college?",
        "What documents are required for admission?",
        "Can students take admission after 10th standard?"
    ],

    courses: [
        "Which courses are available?",
        "How many branches are available in the college?",
        "Is Computer Engineering available in the college?",
        "Is Civil Engineering available in the college?"
    ],

    fees: [
        "What is the college fee structure?",
        "Are scholarships available for students?",
        "How can I apply for a scholarship?",
        "How can I pay college fees?"
    ],

    exams: [
        "Which board conducts diploma examinations?",
        "Where can I find the examination timetable?",
        "How can I check my MSBTE result?",
        "What is a backlog subject?"
    ],

    facilities: [
        "Does the college have a library?",
        "Are sports facilities available?",
        "Does the college provide hostel facilities?",
        "Does the college have computer laboratories?"
    ],

    placement: [
        "Does the college have a Training and Placement Cell?",
        "Does the college provide internship opportunities?",
        "Does the college provide placement guidance?",
        "How can I get internship guidance?"
    ],

    contact: [
        "How can I contact the college?",
        "What is the contact number of the college?",
        "What is the official email address of the college?",
        "What is the official website of the college?"
    ]

};


// Show Category Questions

function showCategory(category) {

    const categoryList = document.getElementById("categoryList");
    const questionPanel = document.getElementById("categoryQuestionPanel");
    const questionContainer = document.getElementById("categoryQuestions");
    const title = document.getElementById("categoryTitle");

    const questions = faqCategories[category];

    if (!questions) {
        return;
    }

    const categoryNames = {
        admission: "🎓 Admission Questions",
        courses: "💻 Courses & Departments",
        fees: "💰 Fees & Scholarships",
        exams: "📝 Examination & Results",
        facilities: "🏫 College Facilities",
        placement: "💼 Training & Placement",
        contact: "📞 Contact Information"
    };

    title.textContent = categoryNames[category];

    questionContainer.innerHTML = "";

    questions.forEach(question => {

        const button = document.createElement("button");

        button.textContent = question;

        button.onclick = function () {
            askQuestion(question);
        };

        questionContainer.appendChild(button);

    });

    categoryList.hidden = true;
    questionPanel.hidden = false;
}


// Back to Categories

function goBackToCategories() {

    document.getElementById("categoryList").hidden = false;

    document.getElementById("categoryQuestionPanel").hidden = true;

}


// Dark Mode Toggle

function toggleDarkMode() {
    document.body.classList.toggle("dark-mode");

    const themeButton = document.getElementById("themeToggle");

    if (document.body.classList.contains("dark-mode")) {
        themeButton.textContent = "☀️ Light Mode";
        localStorage.setItem("theme", "dark");
    } else {
        themeButton.textContent = "🌙 Dark Mode";
        localStorage.setItem("theme", "light");
    }
}

// Remember Selected Theme

window.addEventListener("load", function () {
    const savedTheme = localStorage.getItem("theme");
    const themeButton = document.getElementById("themeToggle");

    if (savedTheme === "dark") {
        document.body.classList.add("dark-mode");
        themeButton.textContent = "☀️ Light Mode";
    }
});

// Restore Chat History When Page Loads

window.addEventListener("load", function () {
    loadChatHistory();
});