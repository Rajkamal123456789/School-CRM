const table = document.getElementById("resultsTable");
let downloadButton = document.getElementById("download_button");
async function loadStudentsMarksReportbyClassSecExamTyp(event) {
  event.preventDefault();

  let classs = document.getElementById("class").value;
  let section = document.getElementById("section").value;
  let examType = document.getElementById("exam_type").value;

  const message = document.getElementById("message");
  message.innerText = "";
  table.innerHTML = "";
  downloadButton.style.display = "none";

  if (examType === "") {
    alert("Please select an Exam Type");
    return;
  }

  try {
    const response = await postCall(
      "/student",
      JSON.stringify({
        action: "get_mark_byexam_type",
        class: classs,
        section: section,
        test_type: examType,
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
      <th>Admission No.</th>
      <th>Name</th>`;

    subjects.forEach((sub) => {
      headerRow += `<th>${sub.slice(0, 4).toUpperCase()}</th>`;
    });

    headerRow += `</tr>`;
    table.innerHTML = headerRow;

    data.forEach((student) => {
      let row = `<tr>
        <td>${student.adm}</td>
        <td>${student.name}</td>`;

      subjects.forEach((sub) => {
        let record = student.Marks.find((m) => m.subject === sub);
        row += `<td>${record && record.mark !== null ? record.mark : "-"}</td>`;
      });

      row += `</tr>`;
      table.innerHTML += row;
    });
    table.style.display = "table";
    downloadButton.style.display = "inline-block";
  } catch (err) {
    console.error("Error loading marks report:", err);
    message.innerText = "Failed to load marks report.";
  }
}

let examTypes = [];

async function getExamType() {
  try {
    const response = await postCall(
      "/student",
      JSON.stringify({
        action: "get_exam_type",
      })
    );

    examTypes = response.result.exam_type || [];
  } catch (err) {
    console.error("Error fetching exam types:", err);
  }
}

function useExamType() {
  table.innerHTML = "";

  downloadButton.style.display = "none";
  const cls = document.getElementById("class").value;
  const select = document.getElementById("exam_type");

  select.innerHTML = '<option value="">Select Exam Type</option>';

  if (!cls) return;

  const filteredExamTypes = examTypes.filter((item) => item.class == cls);

  filteredExamTypes.forEach((item) => {
    const option = document.createElement("option");
    option.value = item.exam_type;
    option.textContent = item.exam_type;
    select.appendChild(option);
  });
}
