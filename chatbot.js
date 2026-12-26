// 1. All HTML elements mapped by ID
const appContainer = document.getElementById("app-container");
const topBar = document.getElementById("top-bar");
const appTitle = document.getElementById("app-title");
const chatContainer = document.getElementById("chat-container");
const welcomeScreen = document.getElementById("welcome-screen");
const messagesList = document.getElementById("messages-list");
const chatForm = document.getElementById("chat-form");
const messageInput = document.getElementById("message-input");
const sendButton = document.getElementById("send-button");
const resetbtn = document.querySelector(".reset-btn");
const backbtn = document.querySelector(".back-btn");
const loading = document.getElementById("loading");

// 2. Conversation history
const STORAGE_KEY = "my-chat-history";
const MAX_MESSAGES = 10;

let chatHistory = JSON.parse(
    localStorage.getItem(STORAGE_KEY) || "[]"
);

// 3. Save history in localStorage
function saveHistory() {
    chatHistory = chatHistory.slice(-MAX_MESSAGES);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(chatHistory));
}

// 4. Scroll to bottom
function scrollToBottom() {
    chatContainer.scrollTo({
        top: chatContainer.scrollHeight,
        behavior: "smooth"
    });
}

// 5. Display existing messages
function displayMessage(role, content) {

    const messageDiv = document.createElement("div");

    if (role === "user") {
        messageDiv.className = "message user-msg";
        messageDiv.textContent = content;
    } else {
        messageDiv.className = "message bot-msg";
        messageDiv.innerHTML =
            DOMPurify.sanitize(marked.parse(content));
    }

    messagesList.appendChild(messageDiv);
}

// 6. Load previous conversation after refresh
function loadHistory() {

    if (chatHistory.length > 0) {

        welcomeScreen.style.display = "none";

        chatHistory.forEach(message => {
            displayMessage(message.role, message.content);
        });

        scrollToBottom();
    }
}

loadHistory();

// 7. Reset conversation
resetbtn.addEventListener("click", () => {

    chatHistory = [];

    localStorage.removeItem(STORAGE_KEY);

    messagesList.innerHTML = "";

    welcomeScreen.style.display = "block";
});

// 8. Send message
chatForm.addEventListener("submit", async function (e) {

    e.preventDefault();

    const text = messageInput.value.trim();

    if (!text) return;

    welcomeScreen.style.display = "none";

    // Add user message to history
    chatHistory.push({
        role: "user",
        content: text
    });

    saveHistory();

    // Display user message
    displayMessage("user", text);

    messageInput.value = "";

    // Show loading
    messagesList.appendChild(loading);
    loading.classList.remove("hidden");

    sendButton.disabled = true;

    scrollToBottom();

    try {

        // Send conversation history to Spring Boot
        const response = await fetch("https://demo-ai-chatbot-repo.onrender.com/api/get", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                history: chatHistory
            })
        });

        if (!response.ok) {
            throw new Error("Server error: " + response.status);
        }

        const data = await response.text();

        // Add AI response to history
        chatHistory.push({
            role: "assistant",
            content: data
        });

        saveHistory();

        // Display AI response
        displayMessage("assistant", data);

        // scrollToBottom();

    } catch (error) {

        console.error("Error:", error);

        displayMessage(
            "assistant",
            "Sorry! Something went wrong. Please try again."
        );

    } finally {

        loading.classList.add("hidden");
        sendButton.disabled = false;

         scrollToBottom();
    }
});

// 9. Back button
backbtn.addEventListener("click", () => {
    window.location.href = "../GenImage/main.html";
});