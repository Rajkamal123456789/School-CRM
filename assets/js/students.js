var maxMarkAllowed = null;
var studentDetails = null;
// ==================== Get limit Mark Each Subject ===============

function markLimit() {
  const [subjectId, subjectName, className, section] = document
    .getElementById("subject_dropdown")
    .value.split(",");

  const examTypeDropdown = document.getElementById("exam_type").value;

  let result = allData.filter(
    (item) =>
      item.class_name.toString() == className &&
      item.examtype == examTypeDropdown
  );
  let subfilter = result.find((item) => item.subject_id == subjectId);

  if (!subfilter) {
    subfilter = result.find((item) => item.subject_id === null);
  }
  maxMarkAllowed = subfilter.mark;

  return maxMarkAllowed;
}

// ==================== Retrieve Student Page ====================
async function retrieve_student() {
  const student_Admno = sanitizeInput(
    document.getElementById("searchID").value
  );

  let response = await postCall(
    "/student",
    JSON.stringify({
      action: "retrieve",
      student_admno: student_Admno,
    })
  );

  const data = response.result.students;

  const table = document.getElementById("resultsTable");
  const tbody = document.getElementById("resultsBody");

  if (!data || data.length === 0) {
    tbody.innerHTML = `<tr><td colspan="12" style="text-align:center;">No records found</td></tr>`;
  } else {
    let rows = "";
    data.forEach((student) => {
      if (student.active === 1 || student.active === "1") {
        rows += `<tr>
            <td>${student.student_id}</td>
            <td>${student.adm}</td>
            <td>${student.name}</td>
            <td>${student.gender}</td>
            <td>${student.dob}</td>
            <td>${student.ephone}</td>
            <td>${student.class}</td>
            <td>${student.section}</td>
            <td>${student.house}</td>
            <td>${student.lang2}</td>
            <td>${student.lang3}</td>
            <td>${student.enrichment || "-"}</td>
            <td>${student.cca || "-"}</td>
            <td>
              <a href="student_form.html?student_id=${
                student.student_id
              }" class="edit-button">
                  <i class="fa-solid fa-pen-to-square"></i> Edit
              </a>
            </td>
          </tr>`;
      }
    });
    tbody.innerHTML = rows;
  }

  document.getElementById("searchBox").style.display = "none";
  table.style.display = "table";
}

// ==================== Student Form Page ====================
async function populate_student_form(studentId) {
  const response = await postCall(
    "/student",
    JSON.stringify({
      action: "retrieve",
      student_id: studentId,
    })
  );

  const data = response.result.students;

  if (data.length > 0) {
    const student = data[0];

    const [day, month, year] = student.dob.split("-");

    document.getElementById("adm").value = student.adm;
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
    document.getElementById("class").value = student.class || "";
    document.getElementById("section").value = student.section || "";
    document.getElementById("house").value = student.house || "";

    // Trigger language visibility
    updateLangOptions();

    document.getElementById("lang2").value = student.lang2;
    document.getElementById("lang3").value = student.lang3;

    // Trigger enrichment/CCA visibility and populate enrichment options
    updateEnrichmentOptions();

    document.getElementById("enrichment").value = student.enrichment || "";
    document.getElementById("cca").value = student.cca || "";

    const activeSelect = document.getElementById("active");
    if (activeSelect) {
      activeSelect.value = student.active ? "1" : "0";
    }
  } else {
    const message = document.getElementById("message");
    message.innerText = "Student not found.";
    message.style.color = "red";
  }
}

function handle_student_form_submission(studentId) {
  const form = document.getElementById("studentForm");
  const message = document.getElementById("message");
  const title = document.getElementById("title");

  form.addEventListener("submit", async function (e) {
    e.preventDefault();

    const data = {
      action: studentId ? "update" : "create",
      adm: document.getElementById("adm").value,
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
      class: document.getElementById("class").value,
      section: document.getElementById("section").value.toUpperCase(),
      house: document.getElementById("house").value || null,
      lang2: document.getElementById("lang2").value || null,
      lang3: document.getElementById("lang3").value || null,
      enrichment: document.getElementById("enrichment").value || null,
      cca: document.getElementById("cca").value || null,
      staff_id: loggedInUser.user_id,
    };

    if (studentId) {
      data.student_id = studentId;
      const activee = document.getElementById("active");
      data.active = activee ? activee.value : "";
    }

    const response = await postCall("/student", JSON.stringify(data));

    if (response) {
      message.style.color = response.error ? "red" : "green";
      message.innerText =
        response.message || response.error || "Operation complete.";
      if (!studentId && !response.error) {
        form.reset();
        updateEnrichmentOptions(); // Reset enrichment options
      }
    } else {
      message.style.color = "red";
      message.innerText = "Submission failed.";
    }
  });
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
  }
}

// ==================== Marks Submission Page ====================
function populateSubject(subjects) {
  const dropdown = document.getElementById("subject_dropdown");
  dropdown.innerHTML = '<option value="">Select Subject</option>';

  subjects.forEach((sub) => {
    const option = document.createElement("option");
    option.value = `${sub.subject_id},${sub.subject_name},${sub.class},${sub.section}`;
    option.textContent = `${sub.subject_name} - Class ${sub.class} - Section ${sub.section}`;
    dropdown.appendChild(option);
  });
  if (subjects.length > 0) {
    document.getElementById("teacher_id_hidden").value = subjects[0].teacher_id;
  } else {
    document.getElementById("teacher_id_hidden").value = "";
  }
  if (subjectData.length > 0) {
    teacherIdInput.previousElementSibling.style.display = "none";
    teacherIdInput.style.display = "none";
  }
}
async function loadSubjects() {
  if (!teacherIdInput.value) return;

  try {
    const response = await postCall(
      "/student",
      JSON.stringify({
        action: "get_subjects_by_teacher",
        teacher_id: teacherIdInput.value,
      })
    );
    const subjects = response.result.subject_by_teacher;
    populateSubject(subjects);
  } catch (err) {
    alert("Failed to load subjects.");
    console.error(err);
  }
}

function loadExamTypes() {
  const examType = document.getElementById("exam_type");
  if (!examType) return;

  const [subjectId, subjectName, className, section] = document
    .getElementById("subject_dropdown")
    .value.split(",");

  currentSubjectName = subjectName;
  currentClass = className;
  currentSection = section;

  if (!currentClass) return;

  examType.innerHTML =
    '<option selected disabled value="">Select Test Type</option>';

  var getExamType = new Set();
  let result = allData.filter((item) => item.class_name == currentClass);
  let type = result.map((item) => item.examtype);
  if (type.length === 0) {
    alert("No exam types configured for this class. Please contact admin.");
    return;
  }

  for (let exty in type) {
    getExamType.add(type[exty]);
  }
  getExamType.forEach((exType) => {
    const option = document.createElement("option");
    option.value = exType;
    option.textContent = exType;
    examType.appendChild(option);
  });
}

async function loadTestNumbers() {
  const testNumberInput = document.getElementById("test_number");
  if (!testNumberInput) return;

  const subjectDropdown = document.getElementById("subject_dropdown");
  const examTypeDropdown = document.getElementById("exam_type");

  if (!subjectDropdown || !examTypeDropdown) return;

  const [subjectId, subjectName, className, section] =
    subjectDropdown.value.split(",");

  currentSubjectId = subjectId;
  currentClass = className;
  currentSection = section;

  const examType = examTypeDropdown.value;

  testNumberInput.setAttribute("min", 1);
  testNumberInput.removeAttribute("max");

  if (className >= 1 && className <= 3 && examType === "Unit Test") {
    testNumberInput.setAttribute("max", 6);
  } else if (className >= 4 && className <= 10 && examType === "Unit Test") {
    testNumberInput.setAttribute("max", 4);
  } else if (
    ((className >= 4 && className <= 9) || className === 12) &&
    examType === "Term End"
  ) {
    testNumberInput.setAttribute("max", 2);
  } else if (className === 10 && examType === "Term End") {
    testNumberInput.setAttribute("max", 1);
  } else if (className === 11 && examType === "Term End") {
    testNumberInput.setAttribute("max", 3);
  }

  testNumberInput.value = ""; // clear previously entered value
}

async function loadMarks() {
  const subjectDropdown = document.getElementById("subject_dropdown").value;
  const examTypeDropdown = document.getElementById("exam_type");

  if (!subjectDropdown || !examTypeDropdown) return;

  const [subjectId, subjectName, className, section] =
    subjectDropdown.split(",");
  const examType = examTypeDropdown.value;

  currentSubjectName = subjectName;
  currentClass = className;
  currentSection = section;
  currentExamType = examType;

  let maxMark = 80; // Default

  if (className >= 1 && className <= 3 && examType === "Unit Test") {
    maxMark = 20;
  } else if (
    className >= 4 &&
    className <= 5 &&
    (examType === "Unit Test" || examType === "Term End")
  ) {
    maxMark = 40;
  } else if (className >= 6 && className <= 9 && examType === "Unit Test") {
    maxMark = 40;
    if (subjectName === "L3") {
      maxMark = 20;
    }
  } else if (className >= 6 && className <= 8 && examType === "Term End") {
    maxMark = 80;
    if (subjectName === "L3") {
      maxMark = 60;
    }
  } else if (className === 9 && examType === "Term End") {
    maxMark = 80;
    if (subjectName === "AI") {
      maxMark = 50;
    }
  } else if (className === 10 && examType === "Unit Test") {
    maxMark = 40;
  } else if (className === 10 && examType === "Term End") {
    maxMark = 80;
    if (subjectName === "AI") {
      maxMark = 50;
    }
  } else if (className >= 10 && className <= 12 && examType === "Daily Test") {
    maxMark = 20;
  } else if (
    (className === 11 || className === 12) &&
    examType === "Revision Marks"
  ) {
    maxMark = 80;
    if (
      subjectName in
      ["Biology", "Chemistry", "Physics", "Computer Science", "Psychology"]
    ) {
      maxMark = 70;
    }
  }

  const markInputs = document.querySelectorAll(".mark-input");
  markInputs.forEach((input) => {
    input.setAttribute("max", maxMark);
    input.setAttribute("min", 0);
    input.value = "";
  });
}

async function loadStudents(event) {
  event.preventDefault();
  const message = document.getElementById("message");
  message.innerText = "";

  const teacherId = document.getElementById("teacher_id_hidden").value;
  const subjectInfo = document.getElementById("subject_dropdown").value;
  const examType = document.getElementById("exam_type").value;

  if (!teacherId || !subjectInfo || !examType) {
    alert("Please fill in all fields.");
    return;
  }

  const [subjectId, subjectName, className, section] = subjectInfo.split(",");

  currentTeacherId = teacherId;
  currentSubjectId = subjectId;
  currentClass = className;
  currentSection = section;
  let currentExamType = examType;

  try {
    const response = await postCall(
      "/student",
      JSON.stringify({
        action: "get_students_for_subject",
        class: className,
        section: section,
        for_exam: true,
        test_type: currentExamType,
        subject_id: currentSubjectId,
      })
    );

    if (!response.success) {
      alert(response.message || "Unknown error");
      return;
    }

    const students = response.result.students_for_subject;
    studentDetails = students;

    const container = document.getElementById("studentCardsContainer");
    container.innerHTML = "";
    const limitMark = markLimit();

    if (!students.length) {
      container.innerHTML = "<p>No students found.</p>";
      document.getElementById("submitBtn").style.display = "none";
      return;
    }

    const notification = document.getElementById("notification");
    notification.innerHTML = `<strong>Maximum Mark: ${limitMark}</strong>`;
    notification.style.display = "flex";

    students.forEach((student) => {
      const card = document.createElement("div");
      card.className = "student-card";
      card.dataset.studentId = student.student_id;
      studentName = student.student_name;
      card.innerHTML = `
        <strong>${student.student_name}</strong>
        <input type="text" class="mark-input" name="internal_mark" id="${student.student_id}" autocomplete="off"/>
        <span class="text-input">Absent</span>
      `;

      const inputField = card.querySelector(".mark-input");
      const abButton = card.querySelector(".text-input");

      abButton.addEventListener("click", function () {
        inputField.value = "AB";
      });

      inputField.addEventListener("input", function () {
        this.value = this.value.replace(/[^0-9]/g, "");
      });

      container.appendChild(card);
    });

    // Dynamically update the max mark value based on subject/class/type
    loadMarks();

    const submitBtn = document.getElementById("submitBtn");
    submitBtn.style.display = "inline-block";
    submitBtn.textContent = "Submit Marks";
    submitBtn.classList.remove("submitted");
    submitBtn.disabled = false;
  } catch (err) {
    console.error(err);
  }
}

async function submitMarks() {
  const message = document.getElementById("message");
  message.innerText = "";

  const studentCards = document.querySelectorAll(".student-card");
  const marksData = [];

  for (const card of studentCards) {
    const studentId = card.dataset.studentId;

    let student = studentDetails.find(
      (item) => item.student_id.toString() === studentId
    );
    let studentName = student["student_name"];

    const markInput = card.querySelector(".mark-input");
    const mark = markInput.value;

    if (mark === "") {
      message.style.color = "red";
      message.innerText = "Please fill in all marks before submitting.";
      markInput.focus();
      return;
    }

    if (mark > maxMarkAllowed) {
      alert(
        `'${studentName}' mark is higher than maximum mark ${maxMarkAllowed}`
      );
      return;
    }

    const numericMark = parseFloat(mark);
    const min = parseFloat(markInput.getAttribute("min")) || 0;
    const max = parseFloat(markInput.getAttribute("max")) || 100;

    if (numericMark < min || numericMark > max) {
      // message.style.color = "red";
      message.innerText = alert(
        `Marks for student ID ${studentId} must be between ${min} and ${max}.`
      );
      markInput.focus();
      markInput.value = "";
      return;
    }

    marksData.push({
      teacher_id: currentTeacherId,
      subject_id: currentSubjectId,
      class: currentClass,
      section: currentSection,
      student_id: studentId,
      test_type: currentExamType,
      mark: numericMark,
    });
  }

  const response = await postCall(
    "/student",
    JSON.stringify({
      action: "submit_marks",
      marks: marksData,
    })
  );

  if (response.message === "Marks already submitted for this test.") {
    const submitBtn = document.getElementById("submitBtn");
    submitBtn.textContent = "Already Submitted";
    submitBtn.classList.add("submitted");
    submitBtn.disabled = true;
    message.style.color = "red";
    message.innerText =
      "Marks have already been submitted for this test. Please check before re-submitting.";
  } else if (response.success && response.message) {
    const submitBtn = document.getElementById("submitBtn");
    submitBtn.textContent = "Submitted";
    submitBtn.classList.add("submitted");
    submitBtn.disabled = true;
    message.style.color = "green";
    message.innerText = response.message;
  } else {
    const submitBtn = document.getElementById("submitBtn");
    submitBtn.textContent = "Submit";
    submitBtn.classList.remove("submitted");
    submitBtn.disabled = false;
    message.style.color = "red";
    message.innerText =
      "Failed to submit marks: " + (response.message || "Unknown error");
  }
}

//=============== Students Attendance Page ================
let subjectData = sessionStorage.getItem("subject_data");
let dropdown = document.getElementById("class_section_dropdown");
let teacherIdInput = document.getElementById("teacher_id");
subjectData = subjectData ? JSON.parse(subjectData) : [];

document.addEventListener("DOMContentLoaded", () => {
  let currentPage = window.location.pathname.split("/").pop();

  if (currentPage === "student_attendance.html" && subjectData.length > 0) {
    // Hide the element above the teacherIdInput (previous element sibling)
    if (teacherIdInput) {
      if (teacherIdInput.previousElementSibling) {
        teacherIdInput.previousElementSibling.style.display = "none";
      }
      teacherIdInput.style.display = "none";
      teacherIdInput.value = subjectData[0].teacher_id;
      populteClassSectionDropdown(subjectData);
    }
  } else if (
    currentPage === "attendance_report.html" &&
    subjectData.length > 0
  ) {
    populateClass(subjectData);
  } else if (
    currentPage === "marks_submission.html" &&
    subjectData.length > 0
  ) {
    populateSubject(subjectData);
  }
});

async function loadClassSections({ teacherId }) {
  if (!teacherId) return;

  const response = await postCall(
    "/student",
    JSON.stringify({
      action: "get_subjects_by_teacher",
      teacher_id: teacherId,
    })
  );

  const data = response.result.subject_by_teacher;

  if (!data) return;

  populteClassSectionDropdown(data);
}

function populteClassSectionDropdown(data) {
  if (data.length === 0) {
    dropdown.innerHTML =
      '<option value="">No Class & Section Assigned</option>';
    return;
  }

  if (data.length > 0) {
    document.getElementById("teacher_id_hidden").value = data[0].teacher_id;
  } else {
    document.getElementById("teacher_id_hidden").value = "";
  }

  dropdown.innerHTML = '<option value="">Select Class & Section</option>';
  data.forEach((cs) => {
    const option = document.createElement("option");
    option.value = `${cs.class},${cs.section}`;
    option.textContent = `Class ${cs.class} - Section ${cs.section}`;
    dropdown.appendChild(option);
  });
}

async function loadStudentsAttendance({
  cls,
  section,
  container,
  submitBtn,
  presentCount,
  absentCount,
}) {
  if (!cls || !section) return;

  const response = await postCall(
    "/student",
    JSON.stringify({
      action: "get_students_for_subject",
      class: cls,
      section: section,
      for_exam: false,
    })
  );

  const students = response.result.students_for_subject;

  container.innerHTML = "";
  presentCount.textContent = `Present: ${students.length}`;
  absentCount.textContent = "Absent: 0";

  if (!students.length) {
    container.innerHTML = "<p>No students found.</p>";
    submitBtn.style.display = "none";
    return;
  }

  students.forEach((student) => {
    const card = document.createElement("div");
    card.className = "attendance-student-card";
    card.dataset.studentId = student.student_id;

    card.innerHTML = `
        <strong class="student-name">${student.student_name}</strong>
        <div class="attendance-toggle-wrapper">
            <span class="attendance-label">Absent</span>
            <label class="attendance-toggle-switch">
            <input type="checkbox" class="attendance-toggle" checked>
            <span class="attendance-slider"></span>
            </label>
            <span class="attendance-label">Present</span>
        </div>
        `;

    container.appendChild(card);
  });

  submitBtn.style.display = "flex";
  submitBtn.textContent = "Submit";
  submitBtn.disabled = false;
  document.getElementById("summary").style.display = "block";

  container.querySelectorAll(".attendance-toggle").forEach((toggle) => {
    toggle.addEventListener("change", () => {
      updateAttendanceCounts({ container, presentCount, absentCount });
    });
  });
}

function updateAttendanceCounts({ container, presentCount, absentCount }) {
  const toggles = container.querySelectorAll(".attendance-toggle");
  let present = 0;
  toggles.forEach((toggle) => {
    if (toggle.checked) present++;
  });
  const absent = toggles.length - present;
  presentCount.textContent = `Present: ${present}`;
  absentCount.textContent = `Absent: ${absent}`;
}

async function submitAttendance({
  teacherId,
  cls,
  section,
  date,
  container,
  submitBtn,
}) {
  if (!teacherId || !cls || !section || !date) {
    alert("Please fill in all fields.");
    return;
  }

  const records = [];

  container.querySelectorAll(".attendance-student-card").forEach((card) => {
    const studentId = card.dataset.studentId;
    const status = card.querySelector(".attendance-toggle").checked
      ? "Present"
      : "Absent";

    records.push({
      teacher_id: teacherId,
      class: cls,
      section: section,
      student_id: studentId,
      date: date,
      status: status,
    });
  });

  const response = await postCall(
    "/student",
    JSON.stringify({
      action: "submit_attendance",
      attendance: records,
    })
  );

  if (response.message === "Attendance already exists for this date") {
    alert("Attendance already submitted for this date.");
  } else if (response.message === "Attendance Submitted Successfully!") {
    alert("Attendance submitted successfully!");
    submitBtn.disabled = true;
    submitBtn.textContent = "Submitted";
  } else {
    alert("Failed to submit attendance.");
    console.error("Failed to submit attendance.");
  }
}

//============ Attendance Report Page ===============
let classDropdown = document.getElementById("select_class");
let sectionDropdown = document.getElementById("select_section");
let classInput = document.getElementById("class");
let sectionInput = document.getElementById("section");

function populateClass(classData) {
  classInput.style.display = "none";
  sectionInput.style.display = "none";
  if (classData.length === 0) {
    classDropdown.innerHTML =
      '<option value="">No Class & Section Assigned</option>';
    sectionDropdown.innerHTML =
      '<option value="">No Class & Section Assigned</option>';
    return;
  }
  classDropdown.innerHTML = '<option value="">Select Class</option>';
  const uniqueClasses = [...new Set(classData.map((item) => item.class))];
  uniqueClasses.forEach((cls) => {
    const option = document.createElement("option");
    option.value = cls;
    option.textContent = `Class ${cls}`;
    classDropdown.appendChild(option);
  });

  classDropdown.addEventListener("change", () => {
    populateSection(classData);
  });

  classDropdown.style.display = "inline-block";
  sectionDropdown.style.display = "inline-block";
}
function populateSection(classData) {
  sectionInput.style.display = "none";
  if (classData.length === 0) {
    sectionDropdown.innerHTML =
      '<option value="">No Class & Section Assigned</option>';
    return;
  }
  sectionDropdown.innerHTML = '<option value="">Select Section</option>';
  let selectedClass = classDropdown.value;

  if (!selectedClass) return;
  let filteredData = classData.filter((item) => item.class == selectedClass);

  let uniqueSections = [...new Set(filteredData.map((item) => item.section))];

  let sectionData = uniqueSections;
  sectionData.forEach((sec) => {
    let option = document.createElement("option");
    option.value = sec;
    option.textContent = sec;
    sectionDropdown.appendChild(option);
  });
}

async function attendance_report(event) {
  event.preventDefault(); // prevent form from submitting normally

  let classVal = document.getElementById("class").value;
  let sectionVal = document.getElementById("section").value;
  let dateVal = document.getElementById("date").value;

  if (subjectData.length > 0) {
    classVal = classDropdown.value;
    sectionVal = sectionDropdown.value;
  }

  if (!classVal || !sectionVal || !dateVal) {
    alert("Please enter class, section and date.");
    return;
  }

  const response = await postCall(
    "/student",
    JSON.stringify({
      action: "attendance_report",
      class: classVal,
      section: sectionVal,
      date: dateVal,
    })
  );

  const data = response.result.attendance_report;

  const tbody = document.getElementById("resultsBody");
  tbody.innerHTML = "";

  if (data.length === 0) {
    const row = document.createElement("tr");
    row.innerHTML = '<td colspan="2">No attendance records found.</td>';
    tbody.appendChild(row);
    return;
  }

  data.forEach((student) => {
    const row = document.createElement("tr");
    row.innerHTML = `
            <td>${student.name}</td>
            <td>${student.status}</td>
            <td>
                <button class="edit-button" onclick="toggleEditCard(this, '${student.name}', '${student.status}', '${student.student_id}')">
                    <i class="fa fa-pen-to-square"></i> Edit
                </button>
            </td>
        `;
    tbody.appendChild(row);
  });

  document.getElementById("resultsTable").style.display = "table";
}

function toggleEditCard(button, name, currentStatus, studentId) {
  const container = document.getElementById("editCardContainer");
  container.innerHTML = "";

  const isPresent = currentStatus === "Present";

  const card = document.createElement("div");
  card.className = "attendance-student-card";
  card.dataset.studentName = name;
  card.dataset.studentId = studentId; // ✅ add this

  card.innerHTML = `
        <strong class="student-name">${name}</strong>
        <div class="attendance-toggle-wrapper">
            <span class="attendance-label">Absent</span>
            <label class="attendance-toggle-switch">
                <input type="checkbox" class="attendance-toggle" ${
                  isPresent ? "checked" : ""
                }>
                <span class="attendance-slider"></span>
            </label>
            <span class="attendance-label">Present</span>
        </div>
    `;

  container.appendChild(card);
  document.getElementById("updateAttendanceBtn").style.display = "inline-block";
}

async function submitUpdatedAttendance() {
  const card = document.querySelector(
    "#editCardContainer .attendance-student-card"
  );
  const message = document.getElementById("message");

  if (!card) return;

  const studentName = card.dataset.studentName;
  const studentId = card.dataset.studentId; // ✅ use this
  const toggle = card.querySelector(".attendance-toggle");
  const status = toggle.checked ? "Present" : "Absent";

  let classVal = document.getElementById("class").value;
  let sectionVal = document.getElementById("section").value;
  let dateVal = document.getElementById("date").value;

  if (subjectData.length > 0) {
    classVal = classDropdown.value;
    sectionVal = sectionDropdown.value;
  }
  if (!classVal || !sectionVal || !dateVal) {
    alert("Please enter class, section and date.");
    return;
  }
  try {
    const response = await postCall(
      "/student",
      JSON.stringify({
        action: "update_attendance",
        student_id: studentId,
        name: studentName,
        class: classVal,
        section: sectionVal,
        date: dateVal,
        status: status,
      })
    );

    if (response.message) {
      message.style.color = "green";
      message.textContent = response.message;
    } else {
      message.style.color = "red";
      message.textContent = response.error || "An unknown error occurred.";
    }
  } catch (error) {
    message.style.color = "red";
    message.textContent = "Update failed. Please try again.";
    console.error("Error:", error);
  }
}

async function loadTopAbsent(mode) {
  let classVal = document.getElementById("class").value;
  let sectionVal = document.getElementById("section").value;

  if (subjectData.length > 0) {
    classVal = classDropdown.value;
    sectionVal = sectionDropdown.value;
  }
  if (!classVal || !sectionVal) {
    alert("Please enter class, section");
    return;
  }

  const response = await postCall(
    "/student",
    JSON.stringify({
      action: "top_absent_students",
      class: classVal,
      section: sectionVal,
      mode,
    })
  );

  const tbody = document.getElementById("resultsBody");
  const title = document.getElementById("reportTitle");
  tbody.innerHTML = "";

  // Set Title
  title.textContent =
    mode === "weekly" ? "Weekly Absent Report" : "Monthly Absent Report";

  const data = response.result.absent_student;

  if (!data.length) {
    tbody.innerHTML = `<tr><td colspan="2">No data found</td></tr>`;
    return;
  }

  data.forEach((entry) => {
    const row = document.createElement("tr");
    row.innerHTML = `<td>${entry.name}</td><td>${entry.days_absent} days</td>`;
    tbody.appendChild(row);
  });

  document.getElementById("resultsTable").style.display = "table";
}

// Utility: hide the search row safely
function hideSearchRow() {
  const box = document.querySelector(".activity-search-row");
  if (box) box.style.display = "none";
}

//============= Class Enrichment Report ==============
async function loadClassEnrichmentData() {
  const enrichment = document.getElementById("enrichmentSelect").value;

  try {
    const response = await postCall(
      "/student",
      JSON.stringify({
        action: "class_enrichment_report",
        enrichment: enrichment,
      })
    );

    const data = response.result.enrichment_report;

    const table = document.getElementById("resultsTable");
    const tbody = document.getElementById("resultsBody");
    tbody.innerHTML = "";

    if (!data || data.length === 0) {
      tbody.innerHTML = `<tr><td colspan="2">No students found for ${enrichment}</td></tr>`;
      table.style.display = "table";
      return;
    }

    const grouped = {};
    data.forEach((student) => {
      if (!grouped[student.class]) grouped[student.class] = [];
      grouped[student.class].push(student.name);
    });

    for (const className in grouped) {
      const students = grouped[className];
      students.forEach((name, index) => {
        const row = document.createElement("tr");
        if (index === 0) {
          const classCell = document.createElement("td");
          classCell.textContent = className;
          classCell.rowSpan = students.length;
          row.appendChild(classCell);
        }
        const nameCell = document.createElement("td");
        nameCell.textContent = name;
        row.appendChild(nameCell);
        tbody.appendChild(row);
      });
    }

    hideSearchRow();
    table.style.display = "table";
  } catch (err) {
    console.error("Failed to load enrichment report:", err);
    document.getElementById(
      "resultsBody"
    ).innerHTML = `<tr><td colspan="2">Error loading data</td></tr>`;
  }
}

//============= Enrichment Class Report ==============
async function loadEnrichmentClassData() {
  const classValue = document.getElementById("classSelect").value;

  try {
    const response = await postCall(
      "/student",
      JSON.stringify({
        action: "enrichment_class_report",
        classnum: classValue,
      })
    );

    const data = response.result.enrichment_class_report;

    const table = document.getElementById("resultsTable");
    const tbody = document.getElementById("resultsBody");
    tbody.innerHTML = "";

    if (!data.length) {
      tbody.innerHTML = `<tr><td colspan="2">No records found for class ${classValue}</td></tr>`;
      table.style.display = "table";
      return;
    }

    const grouped = {};
    data.forEach((student) => {
      if (!grouped[student.enrichment]) grouped[student.enrichment] = [];
      grouped[student.enrichment].push(student.name);
    });

    for (const enrichment in grouped) {
      const students = grouped[enrichment];
      students.forEach((name, index) => {
        const row = document.createElement("tr");
        if (index === 0) {
          const enrichCell = document.createElement("td");
          enrichCell.textContent = enrichment;
          enrichCell.rowSpan = students.length;
          row.appendChild(enrichCell);
        }
        const nameCell = document.createElement("td");
        nameCell.textContent = name;
        row.appendChild(nameCell);
        tbody.appendChild(row);
      });
    }

    hideSearchRow();
    table.style.display = "table";
  } catch (err) {
    console.error("Error fetching enrichment data:", err);
    document.getElementById(
      "resultsBody"
    ).innerHTML = `<tr><td colspan="2">Error loading report.</td></tr>`;
  }
}

//============= Class CCA Report ==============
async function loadClassCCAData() {
  const cca = document.getElementById("ccaSelect").value;

  try {
    const response = await postCall(
      "/student",
      JSON.stringify({
        action: "class_cca_report",
        cca: cca,
      })
    );

    const data = response.result.cca_report;

    const table = document.getElementById("resultsTable");
    const tbody = document.getElementById("resultsBody");
    tbody.innerHTML = "";

    if (!data.length) {
      tbody.innerHTML = `<tr><td colspan="2">No students found for ${cca}</td></tr>`;
      table.style.display = "table";
      return;
    }

    const grouped = {};
    data.forEach((student) => {
      if (!grouped[student.class]) grouped[student.class] = [];
      grouped[student.class].push(student.name);
    });

    for (const className in grouped) {
      const students = grouped[className];
      students.forEach((name, index) => {
        const row = document.createElement("tr");
        if (index === 0) {
          const classCell = document.createElement("td");
          classCell.textContent = className;
          classCell.rowSpan = students.length;
          row.appendChild(classCell);
        }
        const nameCell = document.createElement("td");
        nameCell.textContent = name;
        row.appendChild(nameCell);
        tbody.appendChild(row);
      });
    }

    hideSearchRow();
    table.style.display = "table";
  } catch (err) {
    console.error("Failed to load CCA report:", err);
    document.getElementById(
      "resultsBody"
    ).innerHTML = `<tr><td colspan="2">Error loading data</td></tr>`;
  }
}

//============= CCA Class Report ==============
async function loadCCAClassData() {
  const classValue = document.getElementById("classSelect").value;

  try {
    const response = await postCall(
      "/student",
      JSON.stringify({
        action: "cca_class_report",
        classnum: classValue,
      })
    );

    const data = response.result.cca_class_report;

    const table = document.getElementById("resultsTable");
    const tbody = document.getElementById("resultsBody");
    tbody.innerHTML = "";

    if (!data.length) {
      tbody.innerHTML = `<tr><td colspan="2">No students found for class ${classValue}</td></tr>`;
      table.style.display = "table";
      return;
    }

    const grouped = {};
    data.forEach((student) => {
      if (!grouped[student.cca]) grouped[student.cca] = [];
      grouped[student.cca].push(student.name);
    });

    for (const cca in grouped) {
      const students = grouped[cca];
      students.forEach((name, index) => {
        const row = document.createElement("tr");
        if (index === 0) {
          const ccaCell = document.createElement("td");
          ccaCell.textContent = cca;
          ccaCell.rowSpan = students.length;
          row.appendChild(ccaCell);
        }
        const nameCell = document.createElement("td");
        nameCell.textContent = name;
        row.appendChild(nameCell);
        tbody.appendChild(row);
      });
    }

    hideSearchRow();
    table.style.display = "table";
  } catch (err) {
    console.error("Error loading CCA data:", err);
    document.getElementById(
      "resultsBody"
    ).innerHTML = `<tr><td colspan="2">Error loading report.</td></tr>`;
  }
}

function sanitizeInput(input) {
  let regex = /[&<>"'/]/g;

  let sanitizedInput = input.replace(regex, function (match) {
    switch (match) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      case "'":
        return "&#x27;";
      case "/":
        return "&#x2F;";
      default:
        return match;
    }
  });

  return sanitizedInput.trim();
}

async function getmaxMark() {
  try {
    const response = await postCall(
      "/teacher",
      JSON.stringify({
        action: "get-class",
      })
    );
    let examMark = response.result.all_class_data;
    if (examMark) {
      allData = examMark;
    } else {
      console.error("Error fetching Mark");
      alert("An error occurred while fetching data");
      return;
    }
  } catch (error) {
    console.error("Error fetching Mark:", error);
    alert("An error occurred while fetching data: " + error.message);
  }
}

async function loadStudentsMarksReport(event) {
  event.preventDefault();
  const message = document.getElementById("message");
  message.innerText = "";

  const teacherId = document.getElementById("teacher_id_hidden").value;
  const subjectInfo = document.getElementById("subject_dropdown").value;
  const examType = document.getElementById("exam_type").value;

  if (!teacherId || !subjectInfo || !examType) {
    alert("Please fill in all fields.");
    return;
  }

  const [subjectId, subjectName, className, section] = subjectInfo.split(",");

  try {
    const response = await postCall(
      "/student",
      JSON.stringify({
        action: "marks_report",
        subject_id: subjectId,
        class: className,
        section: section,
        test_type: examType,
      })
    );

    const data = response.result.report || [];

    const table = document.getElementById("resultsTable");
    const tbody = document.getElementById("resultsBody");

    if (data.length === 0) {
      tbody.innerHTML = `<tr><td colspan="3" style="text-align:center;">No marks records found.</td></tr>`;
    } else {
      let rows = "";
      data.forEach((student) => {
        rows += `
          <tr>
            <td>${student.student_id}</td>
            <td>${student.name}</td>
            <td>${student.mark}</td>
          </tr>`;
      });
      tbody.innerHTML = rows;
    }

    table.style.display = "table";
  } catch (err) {
    console.error("Error loading marks report:", err);
    document.getElementById("message").innerText =
      "Failed to load marks report.";
  }
}

async function cumulative_attendance_report(event) {
  event.preventDefault();

  let classVal = document.getElementById("class").value;
  let sectionVal = document.getElementById("section").value;
  let fromDate = document.getElementById("from_date").value;
  let toDate = document.getElementById("to_date").value;

  if (!classVal || !sectionVal || !fromDate || !toDate) {
    alert("Please fill in class, section, from date, and to date.");
    return;
  }

  try {
    const response = await postCall(
      "/student",
      JSON.stringify({
        action: "cumulative_attendance_report",
        class: classVal,
        section: sectionVal,
        from_date: fromDate,
        to_date: toDate,
      })
    );

    const data = response.result.report;
    const tbody = document.getElementById("resultsBody");
    tbody.innerHTML = "";

    if (!data || data.length === 0) {
      tbody.innerHTML = `<tr><td colspan="4" style="text-align:center;">No attendance records found.</td></tr>`;
      document.getElementById("resultsTable").style.display = "table";
      return;
    }

    let rows = "";
    data.forEach((student) => {
      const present = parseInt(student.present_count) || 0;
      const absent = parseInt(student.absent_count) || 0;
      const totalDays = present + absent;
      const attendancePercent = totalDays > 0 ? (present / totalDays) * 100 : 0;

      const style = attendancePercent < 75 ? "low-attendance" : "";

      rows += `
      <tr>
        <td>${student.student_id}</td>
        <td>${student.name}</td>
        <td class="${style}">${student.present_count}</td>
        <td class="${style}">${student.absent_count}</td>
      </tr>
    `;
    });

    tbody.innerHTML = rows;
    document.getElementById("resultsTable").style.display = "table";
  } catch (err) {
    console.error("Error loading attendance report:", err);
    document.getElementById("message").innerText =
      "Failed to load attendance report.";
  }
}

async function loadStudentsMarksReportbyClassSecExamTyp(event) {
  event.preventDefault();

  let classs = document.getElementById("select_class").value;
  let section = document.getElementById("select_section").value;
  let examType = document.getElementById("exam_type").value;

  const message = document.getElementById("message");
  const table = document.getElementById("resultsTable");
  message.innerText = "";
  table.innerHTML = "";

  try {
    const response = await postCall(
      "/student",
      JSON.stringify({
        action: "get_mark_byexam_type",
        class: classs,
        section: section,
        testType: examType,
      })
    );

    const data = response.result.report;

    if (!data || data.length === 0) {
      message.innerText = "No records found.";
      return;
    }

    let firstStudentMarks = JSON.parse(data[0].Marks);
    let subjects = firstStudentMarks.map((m) => m.subject);

    data.forEach((student) => {
      student.Marks = JSON.parse(student.Marks);
    });

    let headerRow = `<tr>
      <th>Student ID</th>
      <th>Name</th>`;

    subjects.forEach((sub) => {
      headerRow += `<th>${sub}</th>`;
    });

    headerRow += `</tr>`;
    table.innerHTML = headerRow;

    data.forEach((student) => {
      let row = `<tr>
        <td>${student.student_id}</td>
        <td>${student.name}</td>`;

      subjects.forEach((sub) => {
        let record = student.Marks.find((m) => m.subject === sub);
        row += `<td>${record ? record.mark : "-"}</td>`;
      });

      row += `</tr>`;
      table.innerHTML += row;
    });
  } catch (err) {
    console.error("Error loading marks report:", err);
    message.innerText = "Failed to load marks report.";
  }
}

async function getExamType() {
  const response = await postCall(
    "/student",
    JSON.stringify({
      action: "get_exam_type",
    })
  );

  const select = document.getElementById("exam_type");

  const examTypes = response.result.exam_type;

  examTypes.forEach((item) => {
    const option = document.createElement("option");
    option.value = item.exam_type;
    option.textContent = item.exam_type;
    select.appendChild(option);
  });
}

async function init() {
  await getmaxMark();
  // loadStudentsAttendance();
}

init();
