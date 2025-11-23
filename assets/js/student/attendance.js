//=============== Students Attendance Page ================
let subjectData = sessionStorage.getItem("subject_data");
let dropdown = document.getElementById("class_section_dropdown");
let employeeIdInput = document.getElementById("employee_id");
subjectData = subjectData ? JSON.parse(subjectData) : [];

let form = document.getElementById("attendanceForm");
let container = document.getElementById("attendanceCardsContainer");
let submitBtn = document.getElementById("submitAttendanceBtn");
let presentCount = document.getElementById("totalPresent");
let absentCount = document.getElementById("totalAbsent");
let dateInput = document.getElementById("attendance_date");

let attendanceType = "add";
let studentsAttendance = [];

// document.addEventListener("DOMContentLoaded", () => {
//   let currentPage = window.location.pathname.split("/").pop();

//   if (currentPage === "student_attendance.html" && subjectData.length > 0) {
//     // Hide the element above the employeeIdInput (previous element sibling)
//     if (employeeIdInput) {
//       if (employeeIdInput.previousElementSibling) {
//         employeeIdInput.previousElementSibling.style.display = "none";
//       }
//       employeeIdInput.style.display = "none";
//       employeeIdInput.value = subjectData[0].teacher_id;
//       populteClassSectionDropdown(subjectData);
//     }
//   } else if (
//     currentPage === "attendance_report.html" &&
//     subjectData.length > 0
//   ) {
//     populateClass(subjectData);
//   } else if (
//     currentPage === "marks_submission.html" &&
//     subjectData.length > 0
//   ) {
//     populateSubject(subjectData);
//   }
// });
let classsecAllowed = [];
async function loadClassSections(employeeId) {
  if (!employeeId) return;
  showOverlay();

  const response = await postCall(
    "/student",
    JSON.stringify({
      action: "get_subjects_by_teacher",
      employee_id: employeeId,
    })
  );

  classsecAllowed = response.result.subject_by_teacher;
  hideOverlay();
  if (!classsecAllowed) return;

  populateClassSectionDropdown(classsecAllowed);
}

function populateClassSectionDropdown(data) {
  if (data.length === 0) {
    dropdown.innerHTML =
      '<option value="">No Class & Section Assigned</option>';
    return;
  }

  if (data.length > 0) {
    document.getElementById("employee_id_hidden").value = data[0].teacher_id;
  } else {
    document.getElementById("employee_id_hidden").value = "";
  }

  dropdown.innerHTML = '<option value="">Select Class & Section</option>';
  data.forEach((cs) => {
    const option = document.createElement("option");
    option.value = `${cs.class_name},${cs.section}`;
    option.textContent = `Class ${cs.class_name} - Section ${cs.section}`;
    dropdown.appendChild(option);
  });
}

async function loadStudentsAttendance() {
  let clsSection = dropdown.value;
  let cls = clsSection.split(",")[0];
  let section = clsSection.split(",")[1];
  if (!cls || !section) {
    alert("Please select class and section.");
    return;
  }
  let classId = classsecAllowed.find(
    (item) => item.class_name === cls && item.section === section
  );

  if (!classId) {
    container.innerHTML = "<p>No class_id found for this class & section.</p>";
    submitBtn.style.display = "none";
    return;
  }
  let response = await postCall(
    "/student",
    JSON.stringify({
      action: "get_student_attendance",
      class_id: classId.class_id,
      employee_id: classId.employee_id,
      date: dateInput.value,
    })
  );

  let students = response?.result?.students || [];
  studentsAttendance = students;
  container.innerHTML = "";
  if (!students.length) {
    container.innerHTML = "<p>No students found.</p>";
    submitBtn.style.display = "none";
    return;
  }

  for (let i = 0; i < students.length; i++) {
    if (students[i].status != null) {
      alert("Attendance already marked on this date.");
      return;
    }
  }

  attendanceType = "add";

  students.forEach((student) => {
    const card = document.createElement("div");
    card.className = "attendance-student-card";
    card.dataset.admNo = student.adm_no;
    // Set toggle based on existing attendance status
    let isPresent = student.status == "P" || student.status == null;

    card.innerHTML = `
      <strong class="student-name">${student.student_name}</strong>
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
  });

  submitBtn.style.display = "flex";
  submitBtn.disabled = false;
  submitBtn.textContent = "Submit";
  document.getElementById("summary").style.display = "block";

  updateAttendanceCounts({ container, presentCount, absentCount });
  container.querySelectorAll(".attendance-toggle").forEach((toggle) => {
    toggle.addEventListener("change", () => {
      updateAttendanceCounts({ container, presentCount, absentCount });
    });
  });
}

// async function loadStudentsAttendance({
//   cls,
//   section,
//   container,
//   submitBtn,
//   presentCount,
//   absentCount,
// }) {
//   if (!cls || !section) return;

//   const response = await postCall(
//     "/student",
//     JSON.stringify({
//       action: "get_students_for_subject",
//       class: cls,
//       section: section,
//       for_exam: false,
//     })
//   );

//   const students = response.result.students_for_subject;

//   container.innerHTML = "";
//   presentCount.textContent = `Present: ${students.length}`;
//   absentCount.textContent = "Absent: 0";

//   if (!students.length) {
//     container.innerHTML = "<p>No students found.</p>";
//     submitBtn.style.display = "none";
//     return;
//   }

//   students.forEach((student) => {
//     const card = document.createElement("div");
//     card.className = "attendance-student-card";
//     card.dataset.admNo = student.student_id;

//     card.innerHTML = `
//         <strong class="student-name">${student.student_name}</strong>
//         <div class="attendance-toggle-wrapper">
//             <span class="attendance-label">Absent</span>
//             <label class="attendance-toggle-switch">
//             <input type="checkbox" class="attendance-toggle" checked>
//             <span class="attendance-slider"></span>
//             </label>
//             <span class="attendance-label">Present</span>
//         </div>
//         `;

//     container.appendChild(card);
//   });

//   submitBtn.style.display = "flex";
//   submitBtn.textContent = "Submit";
//   submitBtn.disabled = false;
//   document.getElementById("summary").style.display = "block";

//   container.querySelectorAll(".attendance-toggle").forEach((toggle) => {
//     toggle.addEventListener("change", () => {
//       updateAttendanceCounts({ container, presentCount, absentCount });
//     });
//   });
// }

function updateAttendanceCounts({ container, presentCount, absentCount }) {
  const toggles = container.querySelectorAll(".attendance-toggle");
  let present = 0;
  toggles.forEach((toggle) => {
    if (toggle.checked) present++;
  });
  const absent = toggles.length - present;
  presentCount.textContent = `${present}`;
  absentCount.textContent = `${absent}`;
}

async function submitAttendance() {
  let employeeId = employeeIdInput.value;

  let [cls, section] = dropdown.value.split(",");
  let clsID = classsecAllowed.find(
    (item) => item.class_name === cls && item.section === section
  );

  let date = dateInput.value;

  if (!employeeId || !cls || !section || !date) {
    alert("Please fill in all fields.");
    return;
  }

  const records = [];

  container.querySelectorAll(".attendance-student-card").forEach((card) => {
    const admNo = card.dataset.admNo;
    const status = card.querySelector(".attendance-toggle").checked ? "P" : "A";

    records.push({
      employee_id: employeeId,
      class_id: clsID.class_id,
      adm_no: admNo,
      date: date,
      status: status,
    });
  });

  if (records.length === 0) {
    alert("No attendance records to submit.");
    return;
  }
  try {
    const response = await postCall(
      "/student",
      JSON.stringify({
        action: "submit_attendance",
        user_id: loggedInUser.user_id,
        attendance: records,
      })
    );

    if (response.success) {
      alert(response.message || "Attendance submitted successfully.");
      container.innerHTML = "";
      document.getElementById("summary").style.display = "none";
    } else {
      throw new Error(response.message || "Failed to submit attendance.");
    }
  } catch (error) {
    console.error("Error submitting attendance:", error);
    alert(error.message || "An error occurred while submitting attendance.");
  }
}

async function initializePage() {
  await Promise.all([]);
  employeeIdInput.addEventListener("blur", () => {
    const employeeId = employeeIdInput.value;
    loadClassSections(employeeId);
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    loadStudentsAttendance();
  });

  submitBtn.addEventListener("click", (event) => {
    event.preventDefault();
    submitAttendance();
  });

  // set max date to today
  let today = new Date().toISOString().split("T")[0];
  dateInput.setAttribute("max", today);
  // set min date to 5 days ago
  let pastDate = new Date();
  pastDate.setDate(pastDate.getDate() - 5);
  pastDate = pastDate.toISOString().split("T")[0];
  dateInput.setAttribute("min", pastDate);
  dateInput.value = today;
  hideOverlay();
}

document.addEventListener("readystatechange", async () => {
  if (document.readyState === "complete") {
    showOverlay();
    initializePage();
  }
});
