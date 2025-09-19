let roles = document.getElementById("roles");
//================ Retrieve Teacher Page ==========================
async function retrieve_teacher() {
  const teacher_id = document.getElementById("searchID").value;

  const response = await postCall(
    "/teacher",
    JSON.stringify({
      action: "retrieve",
      teacher_id: teacher_id,
    })
  );

  const data = response.result.teachers;

  const table = document.getElementById("resultsTable");
  const tbody = document.getElementById("resultsBody");
  tbody.innerHTML = "";

  if (!data || data.length === 0) {
    tbody.innerHTML = `<tr><td colspan="12" style="text-align:center;">No records found</td></tr>`;
  } else {
    data.forEach((teacher) => {
      if (teacher.active === 1 || teacher.active === "1") {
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
                    <td>${teacher.subjects_taught}</td>
                    <td>
                        <a href="teacher_form.html?teacher_id=${
                          teacher.employee_id
                        }" class="edit-button">
                            <i class="fa-solid fa-pen-to-square"></i> Edit
                        </a>
                    </td>
                    <td>
                        <a class="edit-button" href="teacher_subject_mapping.html?teacher_id=${
                          teacher.employee_id
                        }&class_levels=${encodeURIComponent(
          teacher.class_levels
        )}">
                            <i class="fa-solid fa-link"></i> Add Subject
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

//============== Teachers Form Page ====================
async function populate_teacher_form(teacherId) {
  const response = await postCall(
    "/teacher",
    JSON.stringify({
      action: "retrieve",
      teacher_id: teacherId,
    })
  );

  const data = response.result.teachers;

  if (data.length > 0) {
    const teacher = data[0]; // <- Fix: access the object properly
    document.getElementById("teacher_id").value = teacher.teacher_id;
    document.getElementById("employee_id").value = teacher.employee_id;
    document.getElementById("first_name").value = teacher.first_name;
    document.getElementById("last_name").value = teacher.last_name;
    document.getElementById("city").value = teacher.city;
    document.getElementById("state").value = teacher.state;
    document.getElementById("address").value = teacher.address;
    document.getElementById("mobile").value = teacher.mobile;
    document.getElementById("emergency_contact").value =
      teacher.emergency_contact;
    document.getElementById("email").value = teacher.email;
    document.getElementById("blood_group").value = teacher.blood_group;
    document.getElementById("date_of_joining").value = teacher.date_of_joining;
    document.getElementById("account_details").value = teacher.account_details;
    document.getElementById("pf_details").value = teacher.pf_details;
    document.getElementById("epf").value = teacher.epf;
    document.getElementById("esi").value = teacher.esi;
    document.getElementById("years_of_experience").value =
      teacher.years_of_experience || "";
    document.getElementById("qualifications").value = teacher.qualifications;
    document.getElementById("role").value = teacher.role;
    document.getElementById("class_levels").value = teacher.class_levels || "";
    document.getElementById("subjects_taught").value =
      teacher.subjects_taught || "";
    document.getElementById("roles").value = teacher.permission || "";
    document.getElementById("active").value = teacher.active ? "1" : "0";
  } else {
    const message = document.getElementById("message");
    message.innerText = "Teacher not found.";
    message.style.color = "red";
  }
}

function handle_teacher_form_submission(teacherId) {
  document
    .getElementById("teacher_form")
    .addEventListener("submit", async function (e) {
      e.preventDefault();

      const message = document.getElementById("message");
      const title = document.getElementById("title");

      const data = {
        action: teacherId ? "update" : "create",
        employee_id: document.getElementById("employee_id").value,
        first_name: document.getElementById("first_name").value,
        last_name: document.getElementById("last_name").value || null,
        city: document.getElementById("city").value || null,
        state: document.getElementById("state").value || null,
        address: document.getElementById("address").value,
        mobile: document.getElementById("mobile").value,
        emergency_contact: document.getElementById("emergency_contact").value,
        email: document.getElementById("email").value,
        blood_group: document.getElementById("blood_group").value,
        date_of_joining: document.getElementById("date_of_joining").value,
        account_details:
          document.getElementById("account_details").value || null,
        pf_details: document.getElementById("pf_details").value || null,
        epf: document.getElementById("epf").value || null,
        esi: document.getElementById("esi").value || null,
        years_of_experience:
          document.getElementById("years_of_experience").value || 0,
        qualifications: document.getElementById("qualifications").value || null,
        role: document.getElementById("role").value,
        class_levels: document.getElementById("class_levels").value || null,
        subjects_taught:
          document.getElementById("subjects_taught").value || null,
        permission: document.getElementById("roles").value || null,
      };

      if (teacherId) {
        data.active = document.getElementById("active").value;
        data.teacher_id = teacherId;
        title.innerText = "Teacher Updation Form";
      }

      const response = await postCall("/teacher", JSON.stringify(data));

      if (response) {
        message.style.color = response.error ? "red" : "green";
        message.innerText =
          response.message || response.error || "Operation complete.";
        if (!response.error) {
          document.getElementById("teacher_form").reset();
        }
      } else {
        message.style.color = "red";
        message.innerText = "Submission failed.";
      }
    });
}

//============ Teacher Subject Mapping Page =============
function romanToInt(roman) {
  const romanMap = {
    I: 1,
    II: 2,
    III: 3,
    IV: 4,
    V: 5,
    VI: 6,
    VII: 7,
    VIII: 8,
    IX: 9,
    X: 10,
    XI: 11,
    XII: 12,
  };
  return romanMap[roman.trim().toUpperCase()] || null;
}

function getClassRange(levels) {
  if (!levels) return [1, 12];
  const parts = levels.split("-").map((p) => p.trim());
  if (parts.length !== 2) return [1, 12];
  const start = romanToInt(parts[0]);
  const end = romanToInt(parts[1]);
  return !start || !end ? [1, 12] : [start, end];
}

// async function loadMappedSubjects(teacherId) {
//   try {
//     const response = await postCall(
//       "/teacher",
//       JSON.stringify({
//         action: "get_mapped",
//         teacher_id: teacherId,
//       })
//     );

//     const data = response.result.mapped_subjects;
//     return data || [];
//   } catch (err) {
//     console.error("Error loading mapped subjects:", err);
//     return [];
//   }
// }

let subjectData;
async function loadSubjects(teacherId, classLevel) {
  const [minClass, maxClass] = getClassRange(classLevel);

  const response = await postCall(
    "/teacher",
    JSON.stringify({
      action: "get_subjects",
      class_from: minClass,
      class_to: maxClass,
    })
  );

  subjectData = response.result.mapped_subjects;

  const container = document.getElementById("subjectCardsContainer");
  container.innerHTML = "";

  subjectData.forEach((subject) => {
    const card = document.createElement("div");
    card.className = "subject-card";
    const sectionGroupId = `section-${subject.subject_id}`;

    let alreadyAssigned = JSON.parse(subject.already_assigned || "[]");

    const checkboxes = ["A", "B", "C"]
      .map((section) => {
        let assignedEntry = alreadyAssigned.find(
          (entry) => entry.section === section
        );

        if (assignedEntry) {
          if (parseInt(assignedEntry.teacher_id) === parseInt(teacherId)) {
            return `<label><input type="checkbox" value="${section}" checked /> ${section}</label>`;
          } else {
            return `<label><input type="checkbox" value="${section}" checked disabled /> ${section}</label>`;
          }
        } else {
          return `<label><input type="checkbox" value="${section}" /> ${section}</label>`;
        }
      })
      .join("");

    card.innerHTML = `
                <div class="subject-info">
                    <strong>${subject.subject_name}</strong> (Class ${subject.class})
                </div>
                <div class="section-checkboxes" id="${sectionGroupId}">
                    ${checkboxes}
                </div>
                <button onclick="mapSubject(${teacherId}, ${subject.subject_id})">
                    Add
                </button>
            `;
    container.appendChild(card);
  });

  if (!container.children.length) {
    container.innerHTML = "<p>No subjects found for these class levels.</p>";
  }
}

async function mapSubject(teacherId, subjectId) {
  const sectionContainer = document.getElementById(`section-${subjectId}`);
  const selectedCheckboxes = Array.from(
    sectionContainer.querySelectorAll('input[type="checkbox"]:checked')
  );
  const selectedSections = selectedCheckboxes.map((cb) => cb.value);

  let subject = subjectData.find((s) => s.subject_id === subjectId);
  let prevAssigned = JSON.parse(subject?.already_assigned || "[]")
    .filter((entry) => parseInt(entry.teacher_id) === parseInt(teacherId))
    .map((entry) => entry.section);

  let added = selectedSections.filter(
    (section) => !prevAssigned.includes(section)
  );
  let removed = prevAssigned.filter(
    (section) => !selectedSections.includes(section)
  );

  if (added.length === 0 && removed.length === 0) {
    alert("No changes in sections.");
    return;
  }

  const response = await postCall(
    "/teacher",
    JSON.stringify({
      action: "mapping_subject",
      teacher_id: teacherId,
      subject_id: subjectId,
      added_sections: added,
      removed_sections: removed,
    })
  );

  if (response.success) {
    alert(response.message || "Mapping updated successfully.");
    let subjectIndex = subjectData.findIndex((s) => s.subject_id === subjectId);
    if (subjectIndex !== -1) {
      let alreadyAssigned = JSON.parse(
        subjectData[subjectIndex].already_assigned || "[]"
      );

      alreadyAssigned = alreadyAssigned.filter(
        (entry) =>
          !(
            removed.includes(entry.section) &&
            parseInt(entry.teacher_id) === parseInt(teacherId)
          )
      );

      added.forEach((section) => {
        alreadyAssigned.push({ section, teacher_id: teacherId });
      });

      subjectData[subjectIndex].already_assigned =
        JSON.stringify(alreadyAssigned);
    }
  } else {
    alert(response.error || "Failed to update mapping.");
  }
}

async function getRoles() {
  try {
    const response = await postCall(
      "/teacher",
      JSON.stringify({
        action: "get_roles",
      })
    );

    const data = response.result.roles;
    disaplayRole(data);
  } catch (error) {
    console.error("Error fetching roles:", error);
    alert(error);
    return null;
  }
}

function disaplayRole(data) {
  let roleOptions = `<option value="" disabled selected>Select Role</option>`;
  roles.innerHTML = roleOptions;
  data.forEach((role) => {
    roleOptions += `<option value="${role.role}">${role.role}</option>`;
  });
  roles.innerHTML = roleOptions;
}
