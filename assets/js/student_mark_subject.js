let subjects = [];
downloadButton = document.getElementById("download_button");
const table = document.getElementById("resultsTable");
async function getSubjectByClass() {
  let cls = document.getElementById("class").value;

  try {
    const response = await postCall(
      "/student",
      JSON.stringify({
        action: "get_subjects_for_class",
      })
    );

    let select = document.getElementById("select_subject");

    subjects = response.result.subjects || [];
    updateSubjects();
  } catch (err) {
    console.error("Error fetching subjects:", err);
    alert("Failed to load subjects");
  }
}

function updateSubjects() {
  table.innerHTML = "";
  downloadButton.style.display = "none";
  const cls = document.getElementById("class").value;
  const select = document.getElementById("select_subject");

  select.innerHTML = '<option value="">Select Subject</option>';

  if (!cls) return;

  const filteredSubjects = subjects.filter((item) => item.class == cls);

  filteredSubjects.forEach((item) => {
    const option = document.createElement("option");
    option.value = item.subject_id;
    option.textContent = item.subject_name;
    select.appendChild(option);
  });
}

async function loadStudentsMarksReportbyClassSecSubject(event) {
  table.innerHTML = "";
  downloadButton.style.display = "none";
  event.preventDefault();

  downloadButton.style.display = "none";

  let classs = document.getElementById("class").value;
  let section = document.getElementById("section").value;
  let subject = document.getElementById("select_subject").value;

  const message = document.getElementById("message");
  message.innerText = "";
  table.innerHTML = "";
  downloadButton.style.display = "none";

  if (!classs || !section || !subject) {
    alert("Please select class, section, and subject.");
    return;
  }

  try {
    const response = await postCall(
      "/student",
      JSON.stringify({
        action: "get_mark_bysubject",
        cls: classs,
        section: section,
        subject_id: subject,
      })
    );

    const data = response.result.report;

    if (!data || data.length === 0) {
      message.innerText = "No records found.";
      return;
    }

    let firstMarks = JSON.parse(data[0].Marks);
    let testTypes = firstMarks.map((m) => m.test_type);

    let headerRow = `
      <tr>
        <th>Admission No.</th>
        <th>Name</th>
    `;

    testTypes.forEach((t) => {
      headerRow += `<th>${t}</th>`;
    });

    headerRow += `</tr>`;
    table.innerHTML = headerRow;

    data.forEach((student) => {
      student.Marks = JSON.parse(student.Marks);

      let row = `
        <tr>
          <td>${student.adm}</td>
          <td>${student.name}</td>
      `;

      testTypes.forEach((t) => {
        let record = student.Marks.find((m) => m.test_type === t);
        row += `<td>${record && record.mark !== null ? record.mark : "-"}</td>`;
      });

      row += `</tr>`;
      table.innerHTML += row;
    });
    table.style.display = "table";
    downloadButton.style.display = "block";
  } catch (err) {
    console.error("Error loading marks report:", err);
    message.innerText = "Failed to load marks report.";
  }
}
