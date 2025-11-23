let joiningDateInput = document.getElementById("date_of_joining");
let today = new Date().toISOString().split("T")[0];
joiningDateInput.setAttribute("max", today);

const teacherId = new URLSearchParams(window.location.search).get(
  "employee_id"
);

//============== Teachers Form Page ====================
async function populate_teacher_form(employee_id) {
  showOverlay();
  const response = await postCall(
    "/teacher",
    JSON.stringify({
      action: "retrieve",
      employee_id: employee_id,
    })
  );

  const data = response.result.teachers;

  if (data.length > 0) {
    const teacher = data[0]; // <- Fix: access the object properly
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
    document.getElementById("designation").value = teacher.designation;
    document.getElementById("class_levels").value = teacher.class_levels || "";
    document.getElementById("role").value = teacher.role || "";
    document.getElementById("active").value = teacher.active ? "1" : "0";
    hideOverlay();
  } else {
    hideOverlay();
    const message = document.getElementById("message");
    message.innerText = "Teacher not found.";
    message.style.color = "red";
  }
}

async function handle_teacher_form_submission() {
  showOverlay();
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
    account_details: document.getElementById("account_details").value || null,
    pf_details: document.getElementById("pf_details").value || null,
    epf: document.getElementById("epf").value || null,
    esi: document.getElementById("esi").value || null,
    years_of_experience:
      document.getElementById("years_of_experience").value || 0,
    qualifications: document.getElementById("qualifications").value || null,
    designation: document.getElementById("designation").value,
    class_levels: document.getElementById("class_levels").value || null,
    role: document.getElementById("role").value || null,
    staff_id: loggedInUser.user_id,
  };

  if (teacherId) {
    data.active = document.getElementById("active").value;
    data.old_employee_id = teacherId;
    title.innerText = "Teacher Updation Form";
  }

  //   loop thriugh data and sanitizeInput
  for (let key in data) {
    data[key] = sanitizeInput(data[key]);
  }

  const response = await postCall("/teacher", JSON.stringify(data));

  if (response && response.success) {
    message.style.color = response.error ? "red" : "green";
    message.innerText =
      response.message || response.error || "Operation complete.";
    if (!response.error) {
      document.getElementById("teacher_form").reset();
      alert(response.message || "Submission successful!");
      hideOverlay();
    }
  } else {
    hideOverlay();
    alert(response.message || "Submission failed.");
    message.style.color = "red";
    message.innerText = response.message || "Submission failed.";
  }
}

function displayRole(data) {
  let roles = document.getElementById("role");
  let roleOptions = `<option value="" disabled selected>Select Role</option>`;
  roles.innerHTML = roleOptions;
  data.forEach((role) => {
    roleOptions += `<option value="${role.role}">${role.role}</option>`;
  });
  roles.innerHTML = roleOptions;
}

document.addEventListener("readystatechange", async () => {
  if (document.readyState === "complete") {
    showOverlay();
    initializePage();
  }
});

async function initializePage() {
  // Instantiate Model, View, and Controller
  await Promise.all([fetchRoles()]);
  displayRole(JSON.parse(sessionStorage.getItem("roles")));
  hideOverlay();

  const formButton = document.getElementById("formButton");
  const activeContainer = document.getElementById("activeContainer");

  // formbutton click event - prevent default and call handle_teacher_form_submission
  formButton.addEventListener("click", (event) => {
    event.preventDefault();
    handle_teacher_form_submission();
  });

  if (teacherId) {
    document.getElementById("title").innerText = "Teacher Updation Form";
    formButton.textContent = "Update teacher";
    document.getElementById("employee_id").value = teacherId;

    activeContainer.innerHTML = `
              <label>Active:</label>
              <select id="active">
                  <option value="1">Yes</option>
                  <option value="0">No</option>
              </select>
          `;

    populate_teacher_form(teacherId);
  } else {
    activeContainer.innerHTML = ``;
  }
}
