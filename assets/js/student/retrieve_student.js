// ==================== Retrieve Student Page ====================
async function retrieve_student() {
  const student_Admno = sanitizeInput(
    document.getElementById("searchID").value
  );

  let response = await postCall(
    "/student",
    JSON.stringify({
      action: "retrieve",
      adm_no: student_Admno,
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
      rows += `<tr>
            <td>${student.adm_no}</td>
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
              <a href="student_form.html?adm_no=${
                student.adm_no
              }" class="edit-button">
                  <i class="fa-solid fa-pen-to-square"></i> Edit
              </a>
            </td>
          </tr>`;
    });
    tbody.innerHTML = rows;
  }

  document.getElementById("searchBox").style.display = "none";
  table.style.display = "table";
}
