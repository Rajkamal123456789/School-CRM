let addRoleButton = document.getElementById("add_role");
let roleManagementSection = document.getElementById("role_management");
let roleFormSection = document.getElementById("role_form");
let cancelButton = document.getElementById("cancel_button");
let title = document.getElementById("title");
let table = document.getElementById("resultsTable");
let tbody = document.getElementById("resultsBody");
let roleName = document.getElementById("role_name");
let oldRoleName = document.getElementById("old_role");
let submitButton = document.getElementById("formButton");

addRoleButton.addEventListener("click", async (event) => {
  event.preventDefault();
  title.innerText = "Add New Role";
  roleManagementSection.style.display = "none";
  roleFormSection.style.display = "block";
});

cancelButton.addEventListener("click", (event) => {
  event.preventDefault();
  roleManagementSection.style.display = "block";
  roleFormSection.style.display = "none";
});

submitButton.addEventListener("click", (event) => {
  event.preventDefault();
  saveRole();
});

function editClick(role) {
  title.innerText = `Edit Role - ${role}`;
  roleName.value = role;
  oldRoleName.value = role;
  roleManagementSection.style.display = "none";
  roleFormSection.style.display = "block";
}

let roles = [];
async function getRoles() {
  try {
    const response = await postCall(
      "/teacher",
      JSON.stringify({
        action: "get_roles",
      })
    );

    roles = response.result.roles;
    displayRoles(roles);
  } catch (error) {
    console.error("Error fetching roles:", error);
    alert(error);
    return null;
  }
}

async function saveRole() {
  try {
    let action = oldRoleName.value ? "edit_role" : "add_role";

    const response = await postCall(
      "/teacher",
      JSON.stringify({
        action: action,
        role: roleName.value,
        old_role: oldRoleName.value,
        staff_id: 12345, // Replace with actual staff ID if needed
      })
    );

    if (response.success) {
      alert("Role saved successfully");
      roleFormSection.style.display = "none";
      roleManagementSection.style.display = "block";
      if (action === "edit_role") {
        roles = roles.map((r) =>
          r.role === oldRoleName.value ? { role: roleName.value } : r
        );
      } else {
        roles.push({ role: roleName.value });
      }

      roleName.value = "";
      oldRoleName.value = "";
      displayRoles(roles);
    } else {
      throw new Error(response.message ?? "Unknown error occurred");
    }
  } catch (error) {
    console.error("Error fetching roles:", error);
    alert(error);
    return null;
  }
}

function displayRoles(data) {
  tbody.innerHTML = "";
  if (!data || data.length === 0) {
    tbody.innerHTML = `<tr><td colspan="3" style="text-align:center;">No records found</td></tr>`;
    return;
  }
  data.forEach((role) => {
    const row = `<tr>
        <td>${role.role}</td>
        <td>
          <button class="edit-button" type="button" style="margin:0" onclick="editClick('${role.role}')">
            <i class="fa-solid fa-pen-to-square"></i> Edit
          </button>
        </td>
      </tr>`;
    tbody.innerHTML += row;
  });
  table.style.display = "table";
}

document.addEventListener("readystatechange", async function () {
  if (document.readyState === "complete") {
    await getRoles();
  }
});
