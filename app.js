const $ = (id) => document.getElementById(id);
const askBtn = $("askBtn");
const emptyState = $("emptyState"), loadingState = $("loadingState");
const answerBox = $("answer"), errorBox = $("errorBox"), copyBtn = $("copyBtn");
let currentAnswer = "";

function showError(message) {
  errorBox.textContent = message;
  errorBox.classList.remove("hidden");
  answerBox.classList.add("hidden");
  copyBtn.classList.add("hidden");
}
function setBusy(busy) {
  askBtn.disabled = busy;
  askBtn.innerHTML = busy ? '<span>✦</span> Preparing explanation…' : '<span>✦</span> Explain with MediSafe AI <b>→</b>';
  loadingState.classList.toggle("hidden", !busy);
  emptyState.classList.toggle("hidden", busy || !!currentAnswer);
}
async function ask(question) {
  const q = (question || $("question").value).trim();
  if (!q) { showError("Please enter a question first."); return; }
  errorBox.classList.add("hidden");
  answerBox.classList.add("hidden");
  currentAnswer = "";
  setBusy(true);
  try {
    const res = await fetch("/api/chat", {
      method: "POST", headers: {"Content-Type":"application/json"},
      body: JSON.stringify({question:q, label_text:$("medicineText").value, language:$("language").value})
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Something went wrong.");
    currentAnswer = data.answer || "";
    answerBox.textContent = currentAnswer;
    answerBox.classList.remove("hidden");
    copyBtn.classList.remove("hidden");
    emptyState.classList.add("hidden");
  } catch (err) { showError(err.message); }
  finally { setBusy(false); }
}
askBtn.addEventListener("click", () => ask());
document.querySelectorAll(".suggestion").forEach(btn => btn.addEventListener("click", () => {
  $("question").value = btn.textContent;
  ask(btn.textContent);
}));
copyBtn.addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(currentAnswer); copyBtn.textContent = "Copied"; }
  catch { copyBtn.textContent = "Copy unavailable"; }
});
$("chooseFile").addEventListener("click", () => $("labelFile").click());
$("labelFile").addEventListener("change", async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  $("uploadStatus").textContent = "Reading image…";
  const form = new FormData(); form.append("file", file);
  try {
    const res = await fetch("/api/extract", {method:"POST", body:form});
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Could not read image.");
    $("medicineText").value = data.text;
    $("uploadStatus").textContent = data.note;
  } catch (err) { $("uploadStatus").textContent = err.message; }
});
$("langToggle").addEventListener("click", () => {
  $("language").value = $("language").value === "English" ? "Urdu" : "English";
  $("langToggle").textContent = $("language").value === "English" ? "اردو" : "English";
});
$("language").addEventListener("change", () => {
  $("langToggle").textContent = $("language").value === "English" ? "اردو" : "English";
});
$("question").addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") ask();
});

// Make the label upload area work with Android's file picker and desktop drag-and-drop.
const dropArea = $("dropArea");
function handleLabelFile(file) {
  if (!file) return;
  const allowed = ["image/png", "image/jpeg", "image/webp"];
  if (!allowed.includes(file.type)) {
    $("uploadStatus").textContent = "Please choose a PNG, JPG or WEBP image.";
    return;
  }
  if (file.size > 5 * 1024 * 1024) {
    $("uploadStatus").textContent = "This image is too large. Maximum size is 5 MB.";
    return;
  }
  const transfer = new DataTransfer();
  transfer.items.add(file);
  $("labelFile").files = transfer.files;
  $("uploadStatus").textContent = `Selected: ${file.name}. Reading image…`;
  $("labelFile").dispatchEvent(new Event("change", {bubbles:true}));
}
if (dropArea) {
  ["dragenter", "dragover"].forEach(type => dropArea.addEventListener(type, event => {
    event.preventDefault(); dropArea.classList.add("dragover");
  }));
  ["dragleave", "drop"].forEach(type => dropArea.addEventListener(type, event => {
    event.preventDefault(); dropArea.classList.remove("dragover");
  }));
  dropArea.addEventListener("drop", event => handleLabelFile(event.dataTransfer.files[0]));
  dropArea.addEventListener("keydown", event => {
    if ((event.key === "Enter" || event.key === " ") && event.target === dropArea) {
      event.preventDefault(); $("labelFile").click();
    }
  });
}
