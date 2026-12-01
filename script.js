// Přepínač: true = reálný backend na Renderu, false = demo odpověď bez serveru
const USE_BACKEND = true;

// Endpoint /chat na vašem nasazeném serveru na Renderu
const BACKEND_URL = "https://webs-cg0e.onrender.com/chat";
const STUDENT_ID = "Pospisil_Vit_4IT";

const form = document.getElementById("question-form");
const textarea = document.getElementById("question");
const emailInput = document.getElementById("email");
const answerDiv = document.getElementById("answer");
const submitButton = form.querySelector("button");

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const text = textarea.value.trim();
  const email = emailInput.value.trim();

  if (!text) {
    answerDiv.textContent = "Nejdřív napiš dotaz.";
    textarea.focus();
    return;
  }

  answerDiv.textContent = "Zpracovávám dotaz…";
  submitButton.disabled = true;

  try {
    const payload = {
      message: text,
      student: STUDENT_ID,
      email: email || null
    };

    // --- FAKE MODE (bez backendu) ---
    if (!USE_BACKEND) {
      answerDiv.textContent =
        `Demo odpověď (bez serveru)\n\n` +
        `Student: ${payload.student}\n` +
        `Dotaz: ${payload.message}`;
      textarea.value = "";
      return;
    }

    // --- REAL MODE (s backendem) ---
    const res = await fetch(BACKEND_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const data = await res.json().catch(() => null);

    if (!res.ok) {
      const serverError = data && data.error ? data.error : `HTTP ${res.status}`;
      answerDiv.textContent = "Server vrátil chybu: " + serverError;
      return;
    }

    if (data && data.reply) {
      answerDiv.textContent = data.reply;
      textarea.value = "";
    } else if (data && data.error) {
      answerDiv.textContent = "Chyba serveru: " + data.error;
    } else {
      answerDiv.textContent = "Server nevrátil žádnou odpověď.";
    }
  } catch (err) {
    console.error(err);
    answerDiv.textContent = "Nepodařilo se spojit se serverem.";
  } finally {
    submitButton.disabled = false;
  }
});
