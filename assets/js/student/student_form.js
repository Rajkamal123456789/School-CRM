let classsecAllowed = [];
let studentId = null;
// ==================== Student Form Page ====================
async function populate_student_form(adm_no) {
  const response = await postCall(
    "/student",
    JSON.stringify({
      action: "retrieve",
      adm_no: adm_no,
    })
  );

  const data = response.result.students;

  if (data.length > 0) {
    const student = data[0];

    const [day, month, year] = student.dob.split("-");

    let foundClsSec = classsecAllowed.find(
      (item) => item.class_id === student.class_id
    );
    console.log(foundClsSec);

    if (foundClsSec) {
      document.getElementById("class").value = foundClsSec.class_name;

      const sectionSelect = document.getElementById("section");
      const sections = classsecAllowed
        .filter((item) => item.class_name === foundClsSec.class_name)
        .map((item) => item.section);

      sectionSelect.innerHTML = `<option disabled value="">Select Section</option>`;
      sections.forEach((sec) => {
        sectionSelect.innerHTML += `<option value="${sec}">${sec}</option>`;
      });

      sectionSelect.value = foundClsSec.section;
    }

    document.getElementById("adm_no").value = student.adm_no;
    document.getElementById("name").value = student.name;
    document.getElementById("gender").value = student.gender;
    document.getElementById("dob").value = `${year}-${month}-${day}`;
    document.getElementById("age").value = student.age;
    document.getElementById("blood_group").value = student.blood_group;
    document.getElementById("fphone").value = student.fphone || "";
    document.getElementById("mphone").value = student.mphone || "";
    document.getElementById("ephone").value = student.ephone;
    document.getElementById("email").value = student.email || "";
    document.getElementById("femail").value = student.femail || "";
    document.getElementById("memail").value = student.memail || "";
    document.getElementById("emis").value = student.emis;
    document.getElementById("aadhar").value = student.aadhar;
    document.getElementById("house").value = student.house || "";

    // Trigger language visibility
    updateLangOptions();

    document.getElementById("lang2").value = student.lang2;
    document.getElementById("lang3").value = student.lang3;

    // Trigger enrichment/CCA visibility and populate enrichment options
    updateEnrichmentOptions();

    document.getElementById("enrichment").value = student.enrichment || "";
    document.getElementById("cca").value = student.cca || "";
  } else {
    const message = document.getElementById("message");
    message.innerText = "Student not found.";
    message.style.color = "red";
  }
}

async function handle_student_form_submission() {
  const form = document.getElementById("studentForm");
  const message = document.getElementById("message");
  const title = document.getElementById("title");

  showOverlay();

  let classValue = document.getElementById("class").value;
  let section = document.getElementById("section").value;
  let classId = getClassSectionId(parseInt(classValue), section);

  const data = {
    action: studentId ? "update" : "create",
    adm_no: document.getElementById("adm_no").value,
    name: document.getElementById("name").value,
    gender: document.getElementById("gender").value,
    dob: document.getElementById("dob").value,
    age: document.getElementById("age").value,
    blood_group: document.getElementById("blood_group").value,
    fphone: document.getElementById("fphone").value || null,
    mphone: document.getElementById("mphone").value || null,
    ephone: document.getElementById("ephone").value,
    email: document.getElementById("email").value || null,
    femail: document.getElementById("femail").value || null,
    memail: document.getElementById("memail").value || null,
    emis: document.getElementById("emis").value,
    aadhar: document.getElementById("aadhar").value,
    class_id: classId,
    section: document.getElementById("section").value.toUpperCase(),
    house: document.getElementById("house").value || null,
    lang2: document.getElementById("lang2").value || null,
    lang3: document.getElementById("lang3").value || null,
    enrichment: document.getElementById("enrichment").value || null,
    cca: document.getElementById("cca").value || null,
    user_id: loggedInUser.user_id,
  };

  if (studentId) {
    data.old_adm_no = studentId;
    const activee = document.getElementById("active");
    data.active = activee ? activee.value : "";
  }
  //   loop thriugh data and sanitizeInput
  for (let key in data) {
    data[key] = sanitizeInput(data[key]);
  }

  const response = await postCall("/student", JSON.stringify(data));

  if (response) {
    hideOverlay();
    alert(response.message || "Operation complete.");
    message.style.color = response.error ? "red" : "green";
    message.innerText =
      response.message || response.error || "Operation complete.";
    if (!studentId && !response.error) {
      form.reset();
      updateEnrichmentOptions(); // Reset enrichment options
    }
  } else {
    hideOverlay();
    alert(response.message || "Submission failed.");
    message.style.color = "red";
    message.innerText = "Submission failed.";
  }
}

function calculateAge() {
  const dobInput = document.getElementById("dob").value;
  if (dobInput) {
    const dob = new Date(dobInput);
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const monthDiff = today.getMonth() - dob.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
      age--;
    }
    document.getElementById("age").value = age;
  } else {
    document.getElementById("age").value = "";
  }
}

function updateEnrichmentOptions() {
  const classInput = document.getElementById("class");
  const enrichField = document.getElementById("enrichment");
  const ccaField = document.getElementById("cca");

  const classValue = parseInt(classInput.value);

  // Clear existing enrichment options
  enrichField.innerHTML = "";
  enrichField.disabled = false;
  ccaField.disabled = false;

  if (classValue >= 1 && classValue <= 5) {
    const options = [
      "Athletics",
      "Basketball",
      "Gymnastics",
      "Karate",
      "Skating",
    ];
    options.forEach((opt) => {
      const option = document.createElement("option");
      option.value = opt;
      option.textContent = opt;
      enrichField.appendChild(option);
    });
  } else if (classValue >= 6 && classValue <= 10) {
    const options = [
      "Athletics",
      "Basketball",
      "Volleyball",
      "Tennis",
      "Football",
      "Throwball",
    ];
    options.forEach((opt) => {
      const option = document.createElement("option");
      option.value = opt;
      option.textContent = opt;
      enrichField.appendChild(option);
    });
  } else if (classValue === 11 || classValue === 12) {
    const noneOption = document.createElement("option");
    noneOption.value = "";
    noneOption.textContent = "None";
    enrichField.appendChild(noneOption);
    enrichField.value = "None";
    enrichField.disabled = true;
    ccaField.value = "None";
    ccaField.disabled = true;
  }
}

function updateLangOptions() {
  const classInput = document.getElementById("class");
  const lang2Field = document.getElementById("lang2");
  const lang3Field = document.getElementById("lang3");

  const classValue = parseInt(classInput.value);

  // Reset language fields
  lang2Field.disabled = false;
  lang3Field.disabled = false;

  if (classValue === 10) {
    // Add 'None' to Language 3
    const noneOption = document.createElement("option");
    noneOption.value = "None";
    noneOption.textContent = "None";
    lang3Field.appendChild(noneOption);
    lang3Field.value = "None";
    lang3Field.disabled = true;
  } else if (
    (classValue >= 1 && classValue <= 5) ||
    classValue === 11 ||
    classValue === 12
  ) {
    // Add 'None' to both Language 2 and 3
    const noneOption2 = document.createElement("option");
    noneOption2.value = "None";
    noneOption2.textContent = "None";
    lang2Field.appendChild(noneOption2);
    lang2Field.value = "None";
    lang2Field.disabled = true;

    const noneOption3 = document.createElement("option");
    noneOption3.value = "None";
    noneOption3.textContent = "None";
    lang3Field.appendChild(noneOption3);
    lang3Field.value = "None";
    lang3Field.disabled = true;
  } else {
    // Remove 'None' options if they exist
    Array.from(lang2Field.options).forEach((option) => {
      if (option.value === "None") {
        lang2Field.removeChild(option);
      }
    });
    Array.from(lang3Field.options).forEach((option) => {
      if (option.value === "None") {
        lang3Field.removeChild(option);
      }
    });
  }
}

function loadClassSection() {
  let classSelect = document.getElementById("class");
  let sectionSelect = document.getElementById("section");

  sectionSelect.innerHTML = `<option selected value="">Select Section</option>`;

  const uniqueClasses = [
    ...new Set(classsecAllowed.map((item) => item.class_name)),
  ];

  classSelect.innerHTML = `<option disabled selected value="">Select Class</option>`;
  uniqueClasses.forEach((cls) => {
    classSelect.innerHTML += `<option value="${cls}">${intToRoman(
      parseInt(cls)
    )}</option>`;
  });

  classSelect.addEventListener("change", function () {
    setSection();
    updateEnrichmentOptions();
    updateLangOptions();
  });
}

function setSection() {
  let classSelect = document.getElementById("class");
  let sectionSelect = document.getElementById("section");

  sectionSelect.innerHTML = `<option selected value="">Select Section</option>`;
  const selectedClass = classSelect.value;

  const sections = classsecAllowed
    .filter((item) => item.class_name == selectedClass)
    .map((item) => item.section);

  sectionSelect.disabled = false;
  sectionSelect.innerHTML = `<option disabled selected value="">Select Section</option>`;

  sections.forEach((sec) => {
    sectionSelect.innerHTML += `<option value="${sec}">${sec}</option>`;
  });
}

async function initializePage() {
  await Promise.all([fetchClass()]);
  classsecAllowed = JSON.parse(sessionStorage.getItem("class"));
  loadClassSection();

  const formButton = document.getElementById("formButton");

  formButton.addEventListener("click", handle_student_form_submission);

  updateEnrichmentOptions();
  updateLangOptions();
  hideOverlay();

  // Check if editing an existing student
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.has("adm_no")) {
    studentId = urlParams.get("adm_no");
    document.getElementById("title").innerText = "Edit Student";
    showOverlay();
    await populate_student_form(studentId);
    hideOverlay();
  } else {
    document.getElementById("title").innerText = "Add Student";
  }

  document.getElementById("dob").addEventListener("change", calculateAge);
}

document.addEventListener("readystatechange", async () => {
  if (document.readyState === "complete") {
    showOverlay();
    initializePage();
  }
});
