const employeeId = document.getElementById("employee_id");
const subjectDropdown = document.getElementById("subject_dropdown");
const examTypeDropdown = document.getElementById("exam_type");
const testNumber = document.getElementById("test_number");
const studentCardsContainer = document.getElementById("studentCardsContainer");
const submitBtn = document.getElementById("submitBtn");
const notification = document.getElementById("notification");
const message = document.getElementById("message");

const employeeGroup = document.getElementById('employeeIdCheck');


function getIdbasedonRole(){
  let employee_id;
  if (loggedInUser.role === "Admin") {
    employee_id = employeeId.value;
    return employee_id;
  } else {
    // employee_id = loggedInUser.user_id;
    employee_id = "111"
    return employee_id;
  }
}

let subjects = [];

employeeId.addEventListener("change", () => {
  reset();
});

subjectDropdown.addEventListener("change", () => {
  reset();
  loadExamTypes();
});

examTypeDropdown.addEventListener("change", () => {
  reset();
});

function reset() {
  studentCardsContainer.innerHTML = "";
  submitBtn.style.display = "none";
  notification.style.display = "none";
  message.innerText = "";
}

async function loadSubjects() {

  let employee_id = getIdbasedonRole();

  console.log("empid",employee_id)

  // if (!employeeId.value) return;
  //   showOverlay();

  try {
    const response = await postCall(
      "/student",
      JSON.stringify({
        action: "get_subjects_by_teacher_with_exam_details",
        employee_id: employee_id,
      })
    );
    subjects = response.result.subject_by_teacher;
    if (subjects.length > 0) {
      populateSubject();
    } else {
      alert("No subject assigned");
      hideOverlay();
    }
  } catch (err) {
    hideOverlay();
    alert("Failed to load subjects.");
    console.error(err);
  }
}

function populateSubject() {
  subjectDropdown.innerHTML = '<option value="">Select Subject</option>';

  subjects.forEach((sub) => {
    const option = document.createElement("option");
    option.value = `${sub.subject_id},${sub.class_id}`;
    option.textContent = `${sub.subject} - Class ${sub.class_name} - Section ${sub.section}`;
    subjectDropdown.appendChild(option);
  });

  hideOverlay();
}

function loadExamTypes() {
  examTypeDropdown.innerHTML = "";
  if (subjectDropdown.value == "") {
    examTypeDropdown.innerHTML = '<option value="">Choose a Subject</option>';
    return;
  }
  let [subjectId, classId] = document
    .getElementById("subject_dropdown")
    .value.split(",");

  let examTypeFilter = subjects.find(
    (s) => s.subject_id == subjectId && s.class_id == classId
  );

  let types = JSON.parse(examTypeFilter.marks);
  let testAvailable = false;
  for (let i = 0; i < types.length; i++) {
    if (types[i].exam_type != null) {
      testAvailable = true;
      break;
    }
  }
  if (!testAvailable) {
    alert("No test assigned for the subject");
    return;
  }
  examTypeDropdown.innerHTML = '<option value="">Choose Exam type</option>';
  types.forEach((exType) => {
    if (exType.exam_type != null) {
      const option = document.createElement("option");
      option.value = exType.exam_type;
      option.textContent = exType.exam_type;
      examTypeDropdown.appendChild(option);
    }
  });
}

async function getStudents() {
  let [subjectId, classId] = document
    .getElementById("subject_dropdown")
    .value.split(",");
  let test_type = examTypeDropdown.value;
  showOverlay();
  try {
    const response = await postCall(
      "/student",
      JSON.stringify({
        action: "get_students_for_mark_entry",
        class_id: classId,
        subject_id: subjectId,
        test_type: test_type,
      })
    );
    if (response.success) {
      hideOverlay();
      displayStudents(response.result.students_for_subject);
      console.log(response);
    } else {
      throw new Error(response.message);
    }
  } catch (err) {
    alert(err.message || "Failed to load students");
    console.error(err);
    hideOverlay();
  }
}

async function submitMarks() {
  message.innerText = "";

  let studentCards = document.querySelectorAll(".student-card");
  let marksData = [];

  for (const card of studentCards) {
    let admNo = card.dataset.admNo;
    let studentName = card.dataset.studentName;

    let markInput = card.querySelector(".mark-input");
    let mark = markInput.value;

    if (mark === "") {
      message.style.color = "red";
      message.innerText = "Please fill in all marks before submitting.";
      markInput.focus();
      return;
    }

    let numericMark = mark == "AB" ? "AB" : parseFloat(mark);
    if (numericMark != "AB") {
      let min = parseFloat(markInput.getAttribute("min")) || 0;
      let max = parseFloat(markInput.getAttribute("max")) || 100;

      if (numericMark < min || numericMark > max) {
        message.style.color = "red";
        message.innerHTML = `Marks for <b>${studentName}</b> must be between ${min} and ${max}.`;
        markInput.focus();
        markInput.value = "";
        return;
      }
    }

    marksData.push({
      adm_no: admNo,
      marks_obtained: numericMark,
    });
  }

  let [subjectId, classId] = document
    .getElementById("subject_dropdown")
    .value.split(",");

  let employee_id = getIdbasedonRole();
  let exam_type = examTypeDropdown.value;

  let payload = {
    subject_id: subjectId,
    class_id: classId,
    employee_id: employee_id,
    exam_type: exam_type,
    marks: marksData,
    user_id: loggedInUser.user_id,
    action: "submit_marks",
  };

  console.log("ldhb:",payload);
  
  return;
  try {
    let response = await postCall("/student", JSON.stringify(payload));

    if (response.success) {
      message.innerText = "";
      alert(response.message);
      reset();
    } else {
      throw new Error(response.message);
    }
  } catch (err) {
    hideOverlay();
    console.error(err.message);
    alert(err.message || "Failed to submit marks.");
  }

  //   INSERT INTO `school`.`student_marks` (`adm_no`, `subject_id`, `exam_type`, `class_id`, `marks_obtained`, `employee_id`) VALUES ('1', '1', '1', '1', '1', '1');
}

function displayStudents(students) {
  if (!students.length) {
    studentCardsContainer.innerHTML = "<p>No students found.</p>";
    document.getElementById("submitBtn").style.display = "none";
    return;
  }

  studentCardsContainer.innerHTML = "";
  let limitMark = getMaxMark();

  notification.innerHTML = `<strong>Maximum Mark: ${limitMark}</strong>`;
  notification.style.display = "flex";

  students.forEach((student) => {
    let card = document.createElement("div");
    card.className = "student-card";
    card.dataset.admNo = student.adm_no;
    card.dataset.studentName = student.student_name;
    card.innerHTML = `
        <strong>${student.student_name}</strong>
        <input type="text" class="mark-input" name="internal_mark" id="${student.adm_no}"  min=0 max=${limitMark} autocomplete="off"/>
        <span class="text-input">Absent</span>
      `;

    let inputField = card.querySelector(".mark-input");
    let abButton = card.querySelector(".text-input");

    abButton.addEventListener("click", function () {
      inputField.value = "AB";
    });

    inputField.addEventListener("input", function () {
      this.value = this.value.replace(/[^0-9]/g, "");
    });

    studentCardsContainer.appendChild(card);
  });

  submitBtn.style.display = "inline-block";
  submitBtn.textContent = "Submit Marks";
  submitBtn.classList.remove("submitted");
  submitBtn.disabled = false;
}

function getMaxMark() {
  let [subjectId, classId] = document
    .getElementById("subject_dropdown")
    .value.split(",");

  let examTypeFilter = subjects.find(
    (s) => s.subject_id == subjectId && s.class_id == classId
  );

  let types = JSON.parse(examTypeFilter.marks);
  let examType = examTypeDropdown.value;

  for (let i = 0; i < types.length; i++) {
    if (types[i].exam_type == examType) {
      return types[i].max_mark;
    }
  }
  return 100;
}

async function initializePage() {
  await Promise.all([]);

  if(loggedInUser.role === 'Admin'){
    employeeId.addEventListener("change", loadSubjects);
    hideOverlay();
  }
  else{
    employeeGroup.style.display = 'none';
    loadSubjects();
  }
  
}

document.addEventListener("readystatechange", async () => {
  if (document.readyState === "complete") {
    showOverlay();
    initializePage();
  }
});
