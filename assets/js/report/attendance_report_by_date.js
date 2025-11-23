let classDropdown = document.getElementById("select_class");
let sectionDropdown = document.getElementById("select_section");
const tbody = document.getElementById("resultsBody");
let resultTable = document.getElementById("resultsTable");
let editContainer = document.getElementById("editCardContainer");
let reportContainer = document.getElementById("report_container");
let uploadAttendanceButton = document.getElementById("updateAttendanceBtn");
let title = document.getElementById("reportTitle");
let date = document.getElementById("date");
let classData = [];
let attendanceData = [];

classDropdown.addEventListener("change", () => {
  reportContainer.style.display = "none";
  title.textContent = "";
});
sectionDropdown.addEventListener("change", () => {
  reportContainer.style.display = "none";
  title.textContent = "";
});
date.addEventListener("change", () => {
  reportContainer.style.display = "none";
  title.textContent = "";
});

function populateClass() {
  if (classData.length === 0) {
    classDropdown.innerHTML = '<option value="">No Class Assigned</option>';
    sectionDropdown.innerHTML = '<option value="">No Section Assigned</option>';
    return;
  }
  classDropdown.innerHTML = '<option value="">Select Class</option>';
  const uniqueClasses = [...new Set(classData.map((item) => item.class_name))];

  uniqueClasses.forEach((cls) => {
    const option = document.createElement("option");
    option.value = cls;
    option.textContent = `Class ${cls}`;
    classDropdown.appendChild(option);
  });
  sectionDropdown.innerHTML = '<option value="">Please Choose a Class</option>';
  classDropdown.addEventListener("change", () => {
    populateSection(classData);
  });
}

function populateSection() {
  let selectedClass = classDropdown.value;
  if (selectedClass == "") {
    sectionDropdown.innerHTML =
      '<option value="">Please Choose a Class</option>';
    return;
  }

  if (classData.length === 0) {
    sectionDropdown.innerHTML = '<option value="">No Section Assigned</option>';
    return;
  }
  sectionDropdown.innerHTML = '<option value="">Select Section</option>';

  let filteredData = classData.filter(
    (item) => item.class_name == selectedClass
  );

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

  let classVal = classDropdown.value;
  let sectionVal = sectionDropdown.value;
  let dateVal = date.value;

  if (!classVal || !sectionVal || !dateVal) {
    alert("Please enter class, section and date.");
    return;
  }

  let classId = classData.find(
    (item) => item.class_name === classVal && item.section === sectionVal
  );

  const response = await postCall(
    "/student",
    JSON.stringify({
      action: "attendance_report",
      class_id: classId.class_id,
      date: dateVal,
    })
  );

  attendanceData = response.result.attendance_report;
  displayAttendanceReport();
}

function displayAttendanceReport() {
  let data = attendanceData;
  tbody.innerHTML = "";

  if (data.length === 0) {
    const row = document.createElement("tr");
    row.innerHTML = '<td colspan="2">No attendance records found.</td>';

    tbody.appendChild(row);

    resultTable.style.display = "table";
    reportContainer.style.display = "block";
    editContainer.innerHTML = "";
    uploadAttendanceButton.style.display = "none";
    return;
  }

  data.forEach((student) => {
    const row = document.createElement("tr");

    row.innerHTML = `
            <td>${student.name}</td>
            <td>${student.status == "P" ? "Present" : "Absent"}</td>
            <td>
                <button class="edit-button" onclick="toggleEditCard(this, '${
                  student.name
                }', '${student.status}', '${student.adm_no}')">
                    <i class="fa fa-pen-to-square"></i> Edit
                </button>
            </td>
        `;
    tbody.appendChild(row);
  });

  resultTable.style.display = "table";
  reportContainer.style.display = "block";
  editContainer.innerHTML = "";
  uploadAttendanceButton.style.display = "none";
}

function toggleEditCard(button, name, currentStatus, admNo) {
  editContainer.innerHTML = "";

  const isPresent = currentStatus === "P";

  const card = document.createElement("div");
  card.className = "attendance-student-card";
  card.dataset.studentName = name;
  card.dataset.admNo = admNo; // ✅ add this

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

  editContainer.appendChild(card);
  document.getElementById("updateAttendanceBtn").style.display = "inline-block";
}

async function submitUpdatedAttendance() {
  const card = document.querySelector(
    "#editCardContainer .attendance-student-card"
  );
  const message = document.getElementById("message");

  if (!card) return;

  const studentName = card.dataset.studentName;
  const admNo = card.dataset.admNo; // ✅ use this
  const toggle = card.querySelector(".attendance-toggle");
  const status = toggle.checked ? "P" : "A";

  let classVal = classDropdown.value;
  let sectionVal = sectionDropdown.value;
  let dateVal = date.value;

  if (!classVal || !sectionVal || !dateVal) {
    alert("Please enter class, section and date.");
    return;
  }

  let classId = classData.find(
    (item) => item.class_name === classVal && item.section === sectionVal
  );

  if (!classVal || !sectionVal || !dateVal) {
    alert("Please enter class, section and date.");
    return;
  }
  showOverlay();
  try {
    const response = await postCall(
      "/student",
      JSON.stringify({
        action: "update_attendance",
        adm_no: admNo,
        class_id: classId.class_id,
        date: dateVal,
        status: status,
        user_id: loggedInUser.user_id,
      })
    );

    if (response.success) {
      alert(response.message || "Attendance updated successfully.");
      editContainer.innerHTML = "";
      attendanceData.forEach((student) => {
        if (student.adm_no == admNo) {
          student.status = status;
        }
      });
      displayAttendanceReport();

      hideOverlay();
    } else {
      throw new Error(response.message || "Failed to update attendance.");
    }
  } catch (error) {
    hideOverlay();
    console.error("Error:", error);
    alert(error.message || "An error occurred while updating attendance.");
  }
}

async function loadTopAbsent(mode) {
  let classVal = classDropdown.value;
  let sectionVal = sectionDropdown.value;

  if (!classVal || !sectionVal) {
    alert("Please enter class, section");
    return;
  }

  let classId = classData.find(
    (item) => item.class_name === classVal && item.section === sectionVal
  );

  showOverlay();
  try {
    const response = await postCall(
      "/student",
      JSON.stringify({
        action: "top_absent_students",
        class_id: classId.class_id,
        mode: mode,
      })
    );

    if (response.success) {
      const tbody = document.getElementById("resultsBody");
      tbody.innerHTML = "";

      // Set Title
      title.textContent =
        mode === "weekly" ? "Weekly Absent Report" : "Monthly Absent Report";

      const data = response.result.absent_student;
      console.log(data);

      if (!data.length) {
        tbody.innerHTML = `<tr><td colspan="2">No data found</td></tr>`;
        document.getElementById("resultsTable").style.display = "table";
        reportContainer.style.display = "block";
        hideOverlay();
        return;
      }

      data.forEach((entry) => {
        const row = document.createElement("tr");
        row.innerHTML = `<td>${entry.name}</td><td>${entry.days_absent} days</td>`;
        tbody.appendChild(row);
      });

      document.getElementById("resultsTable").style.display = "table";
      reportContainer.style.display = "block";
      hideOverlay();
    } else {
      throw new Error(response.message || "Failed to fetch the report.");
    }
  } catch (error) {
    console.error("Error:", error);
    alert(error.message || "An error occurred while fetching the report.");
    hideOverlay();
  }
}

// Utility: hide the search row safely
function hideSearchRow() {
  const box = document.querySelector(".activity-search-row");
  if (box) box.style.display = "none";
}

async function initializePage() {
  await Promise.all([fetchClass()]);
  classData = JSON.parse(sessionStorage.getItem("class"));
  populateClass();
  hideOverlay();
}

document.addEventListener("readystatechange", async () => {
  if (document.readyState === "complete") {
    showOverlay();
    initializePage();
  }
});
