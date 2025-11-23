var STAFF_ID = loggedInUser.user_id;

var resultDiv = document.getElementById("result_div");
var resultTable = document.getElementById("resultsTable");
var fetchingDataSection = document.getElementById("fetching_data");

var modal = document.getElementById("modal");

var addBtn = document.getElementById("add-exam-btn");
var submitBtn = document.getElementById("submit");

var E_type = document.getElementById("e_type");

var Label = document.getElementById("label");
var addBtnCls = document.getElementById("add-class-btn");

var subjectInp = document.getElementById("subject");
var classInp = document.getElementById("class");
var examTypeInp = document.getElementById("exam_type");
var markInp = document.getElementById("mark");

var subjectDiv = document.getElementById("subject_div");
var classDiv = document.getElementById("class_div");
var examTypeDiv = document.getElementById("exam_type_div");
var markDiv = document.getElementById("mark_div");

var backBtn1 = document.getElementById("back1");
var backDiv1 = document.getElementById("back_div1");

var backBtn2 = document.getElementById("back2");
var backDiv2 = document.getElementById("back_div2");

var oldExamType = null;
var examTypeData = {};
var classData = {};
var Type = null;
var subjectMap = {};
var prevExamType = null;
var subID2Name = {};
var currData = {};

submitBtn.addEventListener("click", () => {
  if (Type == "add") {
    addExamType();
  } else if (Type == "update") {
    updateExamType();
  } else if (Type == "add-class") {
    addClass();
  } else if (Type == "update-class") {
    updateClass();
  }
});

classInp.addEventListener("change", () => {
  getSubjects(classInp.value);
});

async function updateClass() {
  try {
    let class_name = classInp.value;
    let mark = markInp.value.trim();
    let subject_id = subjectInp.value || null;
    if (!class_name || !mark) {
      alert("Please provide all the required fields!");
      return;
    }
    if (
      isExists(class_name, classData, "class_name") &&
      isExists(subject_id, classData, "subject_id") &&
      isExists(mark, classData, "mark")
    ) {
      alert("Data already exists!");
      return;
    }
    let payload = {
      action: "update-exam-type-class",
      exam_type: prevExamType,
      class_name: class_name,
      subject_id: subject_id || null,
      mark: mark,
      staff_id: STAFF_ID,
      id: currData["id"],
    };
    let response = await postCall("/teacher", JSON.stringify(payload));

    if (response.success) {
      let data = {
        id: currData["id"],
        class_name: class_name,
        mark: mark,
        subject_id: subject_id,
        subject_name: subID2Name[subject_id],
      };
      for (let cls in classData) {
        if (classData[cls]["id"] == currData["id"]) {
          classData[cls] = data;
        }
      }
      showClassReportSection(classData);
      resetForm();
      closeClassModal();
    } else {
      alert(response.message);
    }
  } catch (error) {
    console.error(error);
    alert("An error occurred while updating examtype");
  }
}

async function addClass() {
  try {
    let class_name = classInp.value;
    let mark = markInp.value.trim();
    let subject_id = subjectInp.value || null;
    if (!class_name || !mark) {
      alert("Please provide all the required fields!");
      return;
    }
    if (
      isExists(class_name, classData, "class_name") &&
      isExists(subject_id, classData, "subject_id")
    ) {
      alert("Data already exists!");
      return;
    }
    let payload = {
      action: "add-exam-type-class",
      exam_type: prevExamType,
      class_name: class_name,
      subject_id: subject_id || null,
      mark: mark,
      staff_id: STAFF_ID,
    };
    let response = await postCall("/teacher", JSON.stringify(payload));

    if (response.success) {
      let id = response.result.id;
      let data = {
        class_name: class_name,
        mark: mark,
        subject_id: subject_id || null,
        subject_name: subID2Name[subject_id] || null,
        id: id,
      };
      classData.push(data);
      showClassReportSection(classData);
      closeClassModal();
    } else {
      alert(response.message);
    }
  } catch (error) {
    console.error(error);
    alert("An error occurred while creating new examtype");
  }
}

backBtn1.addEventListener("click", () => {
  showReportSection(examTypeData);
  closeModal();
  addBtnCls.style.display = "none";
  E_type.style.display = "none";
});

backBtn2.addEventListener("click", () => {
  showClassReportSection(classData);
  closeClassModal();
});

addBtnCls.addEventListener("click", () => {
  Label.innerHTML = "New Class";
  openClassModal();
  Type = "add-class";
  classInp.value = "";
  subjectInp.value = "";
  markInp.value = "";
});

addBtn.addEventListener("click", () => {
  Label.innerHTML = "New Exam Type";
  openModal();
  examTypeInp.value = "";
  Type = "add";
  backDiv1.style.display = "block";
});

function includeClassOption() {
  classInp.innerHTML = `<option selected disabled value=''>Please select class</option>`;
  for (let i = 1; i < 13; i++) {
    classInp.innerHTML += `<option value=${i}>${i}</option>`;
  }
}

async function init() {
  includeClassOption();
  showOverlay();
  await getExamType();
}

function openModal() {
  addBtn.style.display = "none";
  resultDiv.style.display = "none";
  modal.style.display = "block";
  fetchingDataSection.style.display = "none";
}

function closeModal() {
  addBtn.style.display = "block";
  resultDiv.style.display = "block";
  modal.style.display = "none";
  backDiv1.style.display = "none";
}

async function updateExamType() {
  try {
    let exam_type = examTypeInp.value.trim().toLowerCase();
    if (!exam_type) {
      alert("Please provide exam type");
      return;
    }
    if (isExists(exam_type, examTypeData, "exam_type")) {
      alert("Exam Type already exists!");
      return;
    }
    exam_type = examTypeInp.value.trim();
    let response = await postCall(
      "/teacher",
      JSON.stringify({
        action: "update-exam-type",
        exam_type: exam_type,
        staff_id: STAFF_ID,
        old_exam_type: oldExamType,
      })
    );

    if (response.success) {
      const data = {
        exam_type: exam_type,
      };
      for (let e_type in examTypeData) {
        if (examTypeData[e_type]["exam_type"] == oldExamType) {
          examTypeData[e_type] = data;
        }
      }
      showReportSection(examTypeData);
      resetForm();
      closeModal();
    } else {
      alert(response.message);
    }
  } catch (error) {
    console.error(error);
    alert("An error occurred while updating examtype");
  }
}

async function addExamType() {
  try {
    let exam_type = examTypeInp.value.trim().toLowerCase();
    if (!exam_type) {
      alert("Please provide exam type");
      return;
    }
    if (isExists(exam_type, examTypeData, "exam_type")) {
      alert("Exam Type already exists!");
      return;
    }
    exam_type = examTypeInp.value.trim();
    let response = await postCall(
      "/teacher",
      JSON.stringify({
        action: "add-exam-type",
        exam_type: exam_type,
        staff_id: STAFF_ID,
      })
    );

    if (response.success) {
      const data = {
        exam_type: exam_type,
      };
      examTypeData.push(data);
      showReportSection(examTypeData);
      resetForm();
      closeModal();
    } else {
      alert(response.message);
    }
  } catch (error) {
    console.error(error);
    alert("An error occurred while creating new examtype");
  }
}

function resetForm() {
  examTypeInp.value = "";
  markInp.value = "";
  subjectInp.value = "";
  classInp.value = "";
}

function activateListener() {
  const exam_type = document.querySelectorAll(".edit-button");
  exam_type.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const btn = e.target;
      const fullData = JSON.parse(
        decodeURIComponent(btn.getAttribute("data-full"))
      );
      callUpdate(fullData);
    });
  });
  const view_details = document.querySelectorAll(".view-button");
  view_details.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const btn = e.target;
      const fullData = JSON.parse(
        decodeURIComponent(btn.getAttribute("data-full"))
      );
      getClass(fullData["exam_type"]);
      addBtn.style.display = "none";
      addBtnCls.style.display = "block";
      backDiv1.style.display = "block";
      E_type.style.display = "block";
      E_type.innerHTML =
        "Class Assignment - " +
        prevExamType
          .split(" ")
          .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
          .join(" ");
    });
  });
}

function openClassModal() {
  examTypeDiv.style.display = "none";
  markDiv.style.display = "flex";
  classDiv.style.display = "flex";
  subjectDiv.style.display = "flex";
  modal.style.display = "block";
  resultDiv.style.display = "none";
  addBtnCls.style.display = "none";
  backDiv1.style.display = "none";
  backDiv2.style.display = "block";
  fetchingDataSection.style.display = "none";
}

function closeClassModal() {
  backDiv2.style.display = "none";
  backDiv1.style.display = "none";
  addBtnCls.style.display = "none";
  modal.style.display = "none";
  addBtnCls.style.display = "block";
  backDiv1.style.display = "block";
  examTypeDiv.style.display = "flex";
  markDiv.style.display = "none";
  classDiv.style.display = "none";
  subjectDiv.style.display = "none";
}

async function callUpdate(data) {
  if (!data["mark"]) {
    Type = "update";
    examTypeInp.value = data["exam_type"];
    Label.innerHTML = "Update Exam Type";
    oldExamType = data["exam_type"];
    openModal();
    backDiv1.style.display = "block";
  } else {
    currData = data;
    Label.innerHTML = "Update Class";
    Type = "update-class";
    classInp.value = data["class_name"];
    markInp.value = data["mark"];
    openClassModal();
    backDiv1.style.display = "none";
    backDiv2.style.display = "block";
    await getSubjects(data["class_name"]);
    subjectInp.value = data["subject_id"] || "";
  }
}

async function getClass(exam_type) {
  showOverlay();
  try {
    if (prevExamType == exam_type) {
      showClassReportSection(classData);
      return;
    }
    prevExamType = exam_type;
    let payload = {
      action: "get-class",
      exam_type: exam_type,
    };
    let response = await postCall("/teacher", JSON.stringify(payload));
    if (response.success) {
      hideOverlay();
      classData = response.result.all_class_data;
      showClassReportSection(classData);
    } else {
      throw new Error(response.message);
    }
  } catch (error) {
    console.error(error);
    alert("An error occurred while fetching class data");
    hideOverlay();
  }
}

function includeSubjectsOption(subjects) {
  subjectInp.innerHTML = `<option value=''>All Subject</option>`;
  for (let sub in subjects) {
    subjectInp.innerHTML += `<option value=${subjects[sub]["subject_id"]}>${subjects[sub]["subject_name"]}</option>`;
  }
}

async function getSubjects(class_id) {
  try {
    if (class_id in subjectMap) {
      includeSubjectsOption(subjectMap[class_id]);
      return;
    }
    showOverlay();
    let payload = {
      action: "get-subjects-by-class",
      class_id: class_id,
    };
    let response = await postCall("/teacher", JSON.stringify(payload));
    if (response.success) {
      let subjects = response.result.all_subjects;
      subjectMap[class_id] = subjects;
      hideOverlay();
      includeSubjectsOption(subjects);
      for (let sub in subjects) {
        subID2Name[subjects[sub]["subject_id"]] = subjects[sub]["subject_name"];
      }
    } else {
      throw new Error(response.message);
    }
  } catch (error) {
    console.error(error);
    alert(error.message || "An error occurred while fetching class data");
    hideOverlay();
  }
}

function showReportSection(data) {
  fetchingDataSection.style.display = "none";
  if (data.length === 0) {
    fetchingDataSection.innerHTML = "<p>There is no exam type</p>";
    fetchingDataSection.style.display = "block";
    resultDiv.style.display = "none";
    return;
  }
  let tableData = {
    tableHeader: [
      [
        new TableStructure("#"),
        new TableStructure("Exam Type"),
        new TableStructure("Action", "2"),
      ],
    ],
    tableBody: [],
  };
  data.forEach((exam, index) => {
    tableData.tableBody.push([
      new TableStructure(index + 1),
      new TableStructure(exam.exam_type),
      new TableStructure(
        createButton(exam, "", 'edit-button" style="margin-top:0', "Edit", true)
      ),
      new TableStructure(
        createButton(
          exam,
          "",
          'view-button" style="margin-top:0',
          "View Details",
          true
        )
      ),
    ]);
  });
  displayResult(tableData, resultTable);
  resultTable.style.display = "table";
  resultDiv.style.display = "block";
  activateListener();
  hideOverlay();
}

function showClassReportSection(data) {
  fetchingDataSection.style.display = "none";
  if (data.length === 0) {
    fetchingDataSection.innerHTML = "<p>Class not assigned</p>";
    fetchingDataSection.style.display = "block";
    resultDiv.style.display = "none";
    return;
  }
  let tableData = {
    tableHeader: [
      [
        new TableStructure("#"),
        new TableStructure("Class"),
        new TableStructure("Subject"),
        new TableStructure("Mark"),
        new TableStructure("Action"),
      ],
    ],
    tableBody: [],
  };
  data.forEach((cls, index) => {
    tableData.tableBody.push([
      new TableStructure(index + 1),
      new TableStructure(cls.class_name),
      new TableStructure(cls.subject_name || "-"),
      new TableStructure(cls.mark),
      new TableStructure(
        createButton(cls, "", 'edit-button" style="margin-top:0', "Edit", true)
      ),
    ]);
  });
  displayResult(tableData, resultTable);
  resultTable.style.display = "table";
  resultDiv.style.display = "block";
  activateListener();
  hideOverlay();
}

async function getExamType() {
  try {
    let payload = {
      action: "get-exam-type",
    };
    let response = await postCall("/teacher", JSON.stringify(payload));
    if (response.success) {
      examTypeData = response.result.all_exam_type;
      showReportSection(examTypeData);
    } else {
      alert(response.message);
    }
  } catch (error) {
    console.error(error);
    alert("An error occurred while fetching exam data");
  }
}

document.addEventListener("readystatechange", async () => {
  if (document.readyState === "complete") {
    init();
  }
});
