const medicines = {
  paracetamol: {
    name: "Paracetamol",
    type: "Pain and fever relief medicine",
    info: "Paracetamol is commonly used for temporary relief of pain and fever. Follow the product label and professional advice.",
    warning: "Taking too much can cause serious liver damage. Check other medicines to avoid accidentally taking multiple products containing paracetamol."
  },
  ors: {
    name: "Oral Rehydration Salts (ORS)",
    type: "Rehydration solution",
    info: "ORS helps replace water and salts lost through dehydration. Mix the sachet with exactly the amount of clean water stated on its packet.",
    warning: "Do not change the water-to-powder ratio. Seek medical care for severe dehydration, blood in stool, or inability to drink."
  },
  cetirizine: {
    name: "Cetirizine",
    type: "Antihistamine",
    info: "Cetirizine is an antihistamine commonly used to relieve allergy symptoms such as sneezing and itching.",
    warning: "It may cause drowsiness in some people. Ask a pharmacist or doctor whether it is suitable for you."
  }
};

const input = document.getElementById("medicineInput");
const result = document.getElementById("result");

function searchMedicine() {
  const query = input.value.trim().toLowerCase();
  const medicine = medicines[query] || Object.values(medicines).find(item => item.name.toLowerCase().includes(query) && query.length > 1);
  if (!query) {
    result.innerHTML = '<div class="result-icon">!</div><div><h3>Please enter a medicine name</h3><p>Try Paracetamol, ORS, or Cetirizine.</p></div>';
    return;
  }
  if (!medicine) {
    result.innerHTML = '<div class="result-icon">?</div><div><h3>No sample entry found</h3><p>This simple project currently includes Paracetamol, ORS, and Cetirizine.</p></div>';
    return;
  }
  result.innerHTML = `<div class="result-icon">＋</div><div><h3>${medicine.name}</h3><p><strong>${medicine.type}</strong></p><p class="detail">${medicine.info}</p><p class="detail"><strong>Safety note:</strong> ${medicine.warning}</p></div>`;
}
document.getElementById("searchBtn").addEventListener("click", searchMedicine);
input.addEventListener("keydown", event => { if (event.key === "Enter") searchMedicine(); });

let isUrdu = false;
document.getElementById("languageBtn").addEventListener("click", () => {
  isUrdu = !isUrdu;
  document.body.classList.toggle("urdu", isUrdu);
  document.documentElement.lang = isUrdu ? "ur" : "en";
  document.querySelectorAll("[data-en]").forEach(element => {
    element.textContent = isUrdu ? element.dataset.ur : element.dataset.en;
  });
  document.getElementById("languageBtn").textContent = isUrdu ? "English" : "اردو";
});
