const medicines = [
["Paracetamol","Pain relief & fever","Paracetamol / acetaminophen","Commonly used for pain and fever.","Too much can seriously damage the liver. Check combination cold products to avoid duplicate ingredients."],
["Ibuprofen","Pain relief & fever","Ibuprofen","An anti-inflammatory pain reliever.","May not be suitable with stomach ulcers, kidney disease, some heart conditions, blood thinners or during parts of pregnancy."],
["Naproxen","Pain relief & fever","Naproxen","An anti-inflammatory pain reliever.","Can cause stomach bleeding and affect kidneys or heart risk. Ask a clinician if you have other conditions."],
["Cetirizine","Allergy","Cetirizine","Used to relieve common allergy symptoms such as sneezing and itching.","May cause drowsiness. Check suitability for children, pregnancy and kidney problems."],
["Loratadine","Allergy","Loratadine","An antihistamine used for allergy symptoms.","Follow the product leaflet; ask a pharmacist about other medicines or health conditions."],
["Amoxicillin","Antibiotics","Amoxicillin","A prescription antibiotic for certain bacterial infections.","Use only when prescribed. It does not treat viral colds or flu. Allergy and resistance risks."],
["Azithromycin","Antibiotics","Azithromycin","A prescription antibiotic for selected bacterial infections.","Use only as prescribed; may interact with other medicines and can affect heart rhythm in some people."],
["Metronidazole","Antibiotics","Metronidazole","A prescription antimicrobial for certain bacterial and parasitic infections.","Use only as prescribed. Ask a pharmacist about alcohol and medicine interactions."],
["Omeprazole","Stomach & digestion","Omeprazole","Reduces stomach acid; used for some reflux and ulcer conditions.","Long-term use should be reviewed by a clinician. Not for every cause of stomach pain."],
["ORS","Stomach & digestion","Oral rehydration salts","Helps replace water and salts lost through diarrhoea or vomiting.","Mix exactly as the packet says using safe water. Seek care for severe dehydration or blood in stool."],
["Loperamide","Stomach & digestion","Loperamide","Can reduce some types of diarrhoea.","Do not use for bloody diarrhoea or high fever without medical advice; not suitable for every child."],
["Metformin","Diabetes","Metformin","A prescription medicine commonly used in type 2 diabetes.","Requires clinician guidance, especially with kidney problems, dehydration or severe illness."],
["Insulin","Diabetes","Various insulin types","A hormone medicine used in diabetes care.","Wrong dose can cause dangerous low blood sugar. Use only with an individual care plan."],
["Amlodipine","Blood pressure & heart","Amlodipine","A prescription medicine used for high blood pressure and some angina.","May cause ankle swelling or dizziness. Do not stop prescribed treatment without advice."],
["Losartan","Blood pressure & heart","Losartan","A prescription medicine used for high blood pressure and some kidney conditions.","Not suitable during pregnancy. Potassium and kidney function may need monitoring."],
["Atorvastatin","Blood pressure & heart","Atorvastatin","A prescription statin used to lower cholesterol and cardiovascular risk.","Report unexplained muscle pain or weakness. Discuss pregnancy and interactions with a clinician."],
["Salbutamol inhaler","Asthma & breathing","Salbutamol / albuterol","A reliever inhaler used for wheezing or shortness of breath in asthma.","Frequent need may signal poor control. Severe breathing difficulty is an emergency."],
["Budesonide inhaler","Asthma & breathing","Budesonide","An inhaled corticosteroid used as a preventer in some asthma plans.","Not usually a quick-relief medicine. Rinse mouth after use and follow prescribed plan."],
["Clotrimazole","Skin & fungal","Clotrimazole","An antifungal used for certain skin or vaginal fungal infections.","Use the correct formulation and seek advice if symptoms persist or worsen."],
["Hydrocortisone cream","Skin & fungal","Hydrocortisone","A mild topical steroid used for some inflamed or itchy skin conditions.","Use only as directed; avoid prolonged use or sensitive areas unless advised."],
["Artificial tears","Eye & ear","Lubricating eye drops","Can relieve some forms of dry-eye discomfort.","Use clean hands and avoid touching the bottle tip to the eye. Eye pain or vision changes need assessment."],
["Ofloxacin ear drops","Eye & ear","Ofloxacin","Prescription antibiotic ear drops for selected ear infections.","Use only when prescribed for the ear condition; do not substitute eye and ear products."],
["Folic acid","Vitamins & supplements","Vitamin B9","A vitamin important for red blood cell formation and pregnancy planning.","The appropriate amount depends on personal circumstances; ask a clinician before high-dose use."],
["Vitamin D","Vitamins & supplements","Cholecalciferol / ergocalciferol","Supports bone health and calcium balance.","Excessive intake can be harmful. Avoid combining multiple high-dose products without advice."],
["Iron","Vitamins & supplements","Ferrous salts","Used to prevent or treat iron deficiency when indicated.","Can be dangerous in overdose, especially for children. Keep locked away."],
["Aspirin","Pain relief & fever","Acetylsalicylic acid","Used in selected pain or cardiovascular situations.","Not suitable for everyone, including many children and people at bleeding risk. Do not start for heart protection without medical advice."],
["Diazepam","Neurological & mental health","Diazepam","A prescription benzodiazepine used for selected conditions.","Can cause dependence and dangerous sedation, especially with alcohol or opioids. Prescription only."],
["Sertraline","Neurological & mental health","Sertraline","A prescription antidepressant used for depression and anxiety disorders.","Effects take time; do not stop suddenly without clinician guidance. Seek urgent help for severe mood changes."],
["Ondansetron","Stomach & digestion","Ondansetron","A prescription anti-nausea medicine used in selected situations.","Can affect heart rhythm and interact with medicines. Ask a clinician about suitability."],
["Adrenaline auto-injector","First aid & emergency","Epinephrine / adrenaline","Emergency medicine used for severe allergic reaction (anaphylaxis).","Use only according to an emergency action plan and seek emergency care immediately after use."]
];
const categories=["All categories",...new Set(medicines.map(m=>m[1]))];
let active="All categories";
const filters=document.getElementById("filters");
const grid=document.getElementById("grid");
const search=document.getElementById("search");
function renderFilters(){filters.innerHTML="";categories.forEach(c=>{const b=document.createElement("button");b.className="filter"+(c===active?" active":"");b.textContent=c;b.onclick=()=>{active=c;renderFilters();render()};filters.appendChild(b)})}
function render(){const q=search.value.toLowerCase().trim();const found=medicines.filter(m=>(active==="All categories"||m[1]===active)&&m.join(" ").toLowerCase().includes(q));document.getElementById("count").textContent=`${found.length} entries`;grid.innerHTML=found.length?found.map(m=>`<article class="card"><span class="tag">${m[1]}</span><h3>${m[0]}</h3><div class="generic">Active ingredient: ${m[2]}</div><p>${m[3]}</p><p class="warning"><strong>Safety:</strong> ${m[4]}</p></article>`).join(""):`<div class="empty">No matching medicine found. Check spelling or choose another category.</div>`}
search.addEventListener("input",render);document.getElementById("clear").onclick=()=>{search.value="";active="All categories";renderFilters();render()};document.getElementById("langBtn").onclick=()=>{document.body.classList.toggle("rtl");document.getElementById("langBtn").textContent=document.body.classList.contains("rtl")?"English / LTR":"اردو / RTL"};renderFilters();render();
