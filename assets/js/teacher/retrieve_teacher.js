//================ Retrieve Teacher Page ==========================
async function retrieve_teacher() {
  const employee_id = document.getElementById("searchID").value;
  showOverlay();
  const response = await postCall(
    "/teacher",
    JSON.stringify({
      action: "retrieve",
      employee_id: employee_id,
    })
  );
  hideOverlay();
  const data = response.result.teachers;

  const table = document.getElementById("resultsTable");
  const tbody = document.getElementById("resultsBody");
  tbody.innerHTML = "";

  if (!data || data.length === 0) {
    tbody.innerHTML = `<tr><td colspan="12" style="text-align:center;">No records found</td></tr>`;
  } else {
    data.forEach((teacher) => {
      console.log(teacher);

      const row = `<tr>
                    <td>${teacher.employee_id}</td>
                    <td>${teacher.first_name}</td>
                    <td>${teacher.last_name}</td>
                    <td>${teacher.city}</td>
                    <td>${teacher.state}</td>
                    <td>${teacher.address}</td>
                    <td>${teacher.mobile}</td>
                    <td>${teacher.email}</td>
                    <td>${teacher.years_of_experience}</td>
                    <td>${teacher.class_levels}</td>
                    <td>
                        <a href="teacher_form.html?employee_id=${
                          teacher.employee_id
                        }" class="edit-button">
                            <i class="fa-solid fa-pen-to-square"></i> Edit
                        </a>
                    </td>
                    <td>
                        <a class="edit-button" href="teacher_subject_mapping.html?employee_id=${
                          teacher.employee_id
                        }&class_levels=${encodeURIComponent(
        teacher.class_levels
      )}&employee_name=${encodeURIComponent(
        teacher.first_name + " " + teacher.last_name
      )}">
                            <i class="fa-solid fa-link"></i> Add Subject
                        </a>
                    </td>
                </tr>`;
      tbody.innerHTML += row;
    });
  }

  document.getElementById("searchBox").style.display = "none";
  table.style.display = "table";
}
