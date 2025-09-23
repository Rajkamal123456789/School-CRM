const resultsBody = document.getElementById("resultsBody");
const table = document.getElementById("resultsTable");

let ctData = [];
async function retrieve_ct() {
  let response = await postCall(
    "/teacher",
    JSON.stringify({
      action: "get_ct_assignment",
    })
  );
  ctData = response.result;
  populateTable(ctData);
}

function populateTable(data) {
  resultsBody.innerHTML = "";

  data.class_teachers.forEach((item) => {
    let select = `<select id="teacher_select_${item.class}_${item.section}">`;
    if (item.employee_id == null) {
      select += `<option value="" disabled selected>-- Select Teacher --</option>`;
    } else {
      select += `<option value="${item.employee_id}" selected>${item.name} (${item.employee_id})</option>`;
    }

    data.unassigned_teachers.forEach((teacher) => {
      select += `<option value="${teacher.employee_id}">${teacher.name}  (${teacher.employee_id})</option>`;
    });

    if (item.employee_id != null) {
      select += `<option value="">-- Unassign Teacher --</option>`;
    }
    ``;
    select += `</select>`;

    resultsBody.innerHTML += `
      <tr>
        <td>${item.class}</td>
        <td>${item.section}</td>
        <td>${select}</td>
        <td><button class="assign-btn" style="margin-top: 0;" onclick="assignTeacher('${item.class}', '${item.section}')">Assign</button></td>
      </tr>
    `;
  });
  table.style.display = "table";
}

async function assignTeacher(classNum, section) {
  let select = document.getElementById(`teacher_select_${classNum}_${section}`);
  let employeeId = select.value;
  let unassignedTeacher = null;

  let oldTeacher = ctData.class_teachers.find(
    (ct) => ct.class == classNum && ct.section == section
  );

  if (oldTeacher && oldTeacher.employee_id) {
    unassignedTeacher = oldTeacher.employee_id;
  }
  if (employeeId == "") {
    let selectedIndex = select.selectedIndex;
    let selectedOption = select.options[selectedIndex].text;
    if (selectedOption === "-- Select Teacher --") {
      alert("Please select a teacher to assign.");
      return;
    } else if (selectedOption === "-- Unassign Teacher --") {
      employeeId = null;
    }
  }
  try {
    let out = {
      action: "assign_ct",
      class: classNum,
      section: section,
      employee_id: employeeId,
      staff_id: loggedInUser.user_id,
    };
    if (unassignedTeacher && unassignedTeacher != employeeId) {
      out.unassigned_teacher = unassignedTeacher;
    }

    const response = await postCall("/teacher", JSON.stringify(out));
    const data = response.result;
    if (response && response.success) {
      let selectedEmployee = ctData.unassigned_teachers.find(
        (t) => t.employee_id == employeeId
      );

      ctData.class_teachers = ctData.class_teachers.map((ct) => {
        if (ct.class == classNum && ct.section == section) {
          return {
            ...ct,
            employee_id: employeeId,
            name: selectedEmployee?.name || null,
          };
        }
        return ct;
      });

      if (employeeId) {
        ctData.unassigned_teachers = ctData.unassigned_teachers.filter(
          (t) => t.employee_id != employeeId
        );
      }

      if (unassignedTeacher) {
        ctData.unassigned_teachers.push({
          employee_id: unassignedTeacher,
          name: oldTeacher.name,
        });
      }
      populateTable(ctData);
      alert(response.message || "Operation successful.");
    } else {
      throw new Error(response.message || "Operation failed.");
    }
  } catch (error) {
    console.error("Error during assignment:", error);
    alert("An error occurred. Please try again.");
  }
}

document.addEventListener("DOMContentLoaded", function () {
  retrieve_ct();
});
