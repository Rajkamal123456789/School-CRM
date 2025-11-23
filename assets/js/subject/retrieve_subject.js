let subjects = [];

async function retrieve_subject() {
  const subject_id = document.getElementById("searchID").value;

  let response = await postCall(
    "/subject",
    JSON.stringify({
      action: "retrieve",
      subject_name: subject_id,
    })
  );

  subjects = response.result.subjects;

  const table = document.getElementById("resultsTable");
  const tbody = document.getElementById("resultsBody");
  tbody.innerHTML = "";

  if (!subjects || subjects.length === 0) {
    tbody.innerHTML = `<tr><td colspan="3" style="text-align:center;">No records found</td></tr>`;
  } else {
    subjects.forEach((subject) => {
      if (subject.active === 1 || subject.active === "1") {
        const row = `<tr>
                <td>${subject.subject}</td>
                <td>${subject.class_name}</td>
                <td>
                <a href="subject_form.html?subject=${encodeURIComponent(
                  JSON.stringify(subject)
                )}" class="edit-button">
                    <i class="fa-solid fa-pen-to-square"></i> Edit
                </a>
                </td>
            </tr>`;
        tbody.innerHTML += row;
      }
    });
  }

  document.getElementById("searchBox").style.display = "none";
  table.style.display = "table";
}
