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

// ==================== Marks Submission Page ====================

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
        action: "get_students_for_mark_entry",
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

//============ Attendance Report Page ===============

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
