// script.js
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("chat-form");
  const userInput = document.getElementById("user-input");
  const chatBox = document.getElementById("chat-box");
  const submitButton = form.querySelector("button");

  // =========================
  // DARK MODE TOGGLE
  // =========================
  const toggleBtn = document.createElement("button");
  toggleBtn.type = "button";
  toggleBtn.textContent = "🌙 Dark Mode";
  toggleBtn.style.marginBottom = "10px";
  toggleBtn.style.cursor = "pointer";

  form.parentElement.insertBefore(toggleBtn, form);

  const darkModeEnabled = localStorage.getItem("darkMode") === "true";
  if (darkModeEnabled) {
    document.body.classList.add("dark");
    toggleBtn.textContent = "☀️ Light Mode";
  }

  toggleBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark");
    const enabled = document.body.classList.contains("dark");
    localStorage.setItem("darkMode", enabled);
    toggleBtn.textContent = enabled ? "☀️ Light Mode" : "🌙 Dark Mode";
  });

  // =========================
  // CHAT LOGIC
  // =========================

  // Full conversation history (SESUIAI BACKEND SPEC)
  const conversation = [];

  // Add message bubble
  function addMessage(role, text) {
    const messageEl = document.createElement("div");
    messageEl.classList.add("message", role);
    messageEl.textContent = text;

    chatBox.appendChild(messageEl);
    chatBox.scrollTop = chatBox.scrollHeight;

    return messageEl;
  }

  // Update message bubble
  function updateMessage(element, newText) {
    if (element) {
      element.textContent = newText;
    }
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const userText = userInput.value.trim();
    if (!userText) return;

    // 1. Show user message
    addMessage("user", userText);

    // 2. Save to conversation
    conversation.push({
      role: "user",
      text: userText
    });

    userInput.value = "";
    submitButton.disabled = true;

    // 3. Thinking indicator
    const thinkingMessage = addMessage("model", "Thinking...");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversation })
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();

      if (data && typeof data.result === "string" && data.result.trim()) {
        updateMessage(thinkingMessage, data.result);

        conversation.push({
          role: "model",
          text: data.result
        });
      } else {
        updateMessage(thinkingMessage, "Sorry, no response received.");
      }

    } catch (error) {
      console.error("Chat request failed:", error);
      updateMessage(thinkingMessage, "Failed to get response from server.");
    } finally {
      submitButton.disabled = false;
      userInput.focus();
    }
  });
});
