let roles = document.getElementById("roles");
let getPermissionsButton = document.getElementById("load");
let permissionContainer = document.getElementById("permission_container");
let submitButton = document.getElementById("submit");

roles.addEventListener("change", (event) => {
  permissionContainer.innerHTML = "";
  submitButton.style.display = "none";
});

getPermissionsButton.addEventListener("click", async (event) => {
  event.preventDefault();
  let selectedRole = roles.value;
  if (!selectedRole) {
    alert("Please select a role");
    return;
  }
  await getPermissions(selectedRole);
});

submitButton.addEventListener("click", (event) => {
  event.preventDefault();
  if (!roles.value) {
    alert("Please select a role");
    return;
  }
  submitPermissions();
});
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

async function getPermissions(role) {
  try {
    const response = await postCall(
      "/teacher",
      JSON.stringify({
        action: "get_permissions",
        role: role,
      })
    );

    let data = response.result.permissions;
    if (data) {
      data = JSON.parse(data);
    }
    if (response.success) {
      displayPermissions(data);
    } else {
      throw new Error(response.message ?? "Unknown error occurred");
    }
  } catch (error) {
    console.error("Error fetching permissions:", error);
    alert(error);
    return null;
  }
}
let menuItems = [
  {
    text: "Roles & Permissions",
    icon: "fas fa-pager",
    dropdown: true,
    items: [
      {
        href: "/manage_roles.html",
        text: "Manage Roles",
      },
      {
        href: "/manage_access.html",
        text: "Manage Permissions",
      },
    ],
  },
  {
    text: "Attendance",
    icon: "fas fa-pager",
    dropdown: true,
    items: [
      {
        href: "/student_attendance.html",
        text: "Submit Student Attendance",
      },
      {
        href: "/attendance_report.html",
        text: "Attendance Report",
      },
    ],
  },
  {
    text: "Reports",
    icon: "fas fa-pager",
    dropdown: true,
    items: [
      {
        href: "/class_enrichment.html",
        text: "Class List for Enrichment Activity",
      },
      {
        href: "/enrichment_class.html",
        text: "Enrichment List for Class",
      },
      {
        href: "/class_cca.html",
        text: "Class List for CCA",
      },
      {
        href: "/cca_class.html",
        text: "CCA List for Class",
      },
    ],
  },
  {
    text: "Subject Management",
    icon: "fas fa-pager",
    dropdown: true,
    items: [
      {
        href: "/subject_form.html",
        text: "Create Subject",
      },
      {
        href: "/retrieve_subject.html",
        text: "Retrieve Subject",
      },
      {
        href: "/teacher_subject_mapping.html",
        text: "Map Subjects to Teacher",
      },
    ],
  },
  {
    text: "User Management",
    icon: "fas fa-pager",
    dropdown: true,
    items: [
      {
        href: "/teacher_form.html",
        text: "Create Teacher",
      },
      {
        href: "/retrieve_teacher.html",
        text: "Retrieve Teachers",
      },
      {
        href: "/student_form.html",
        text: "Create Students",
      },
      {
        href: "/retrieve_student.html",
        text: "Retrieve Students",
      },
    ],
  },
];
function displayPermissions(permission) {
  permissionContainer.innerHTML = "";

  menuItems.forEach((item, i) => {
    let menuItemContainer = document.createElement("div");
    menuItemContainer.classList.add("card");

    let mainMenuHeader = document.createElement("div");
    mainMenuHeader.classList.add("card-header");

    let checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.name = "menu";
    checkbox.value = `menu_${i}`;
    checkbox.id = `menu_${i}`;

    checkbox.addEventListener("change", (e) => {
      updateSubmenuState(i);
    });

    let icon = document.createElement("i");
    icon.classList.add(...item.icon.split(" "));

    let menuLabel = document.createElement("label");
    menuLabel.textContent = item.text;
    menuLabel.htmlFor = `menu_${i}`;

    mainMenuHeader.appendChild(checkbox);
    mainMenuHeader.appendChild(icon);
    mainMenuHeader.appendChild(menuLabel);

    menuItemContainer.appendChild(mainMenuHeader);
    permissionContainer.appendChild(menuItemContainer);

    let submenuCheckboxes = [];

    if (item.dropdown && item.items) {
      let submenuContainer = document.createElement("div");
      submenuContainer.classList.add("card-list");
      item.items.forEach((subitem, j) => {
        let submenuItem = document.createElement("div");
        submenuItem.classList.add("card-list-item");

        let submenuCheckbox = document.createElement("input");
        submenuCheckbox.type = "checkbox";
        submenuCheckbox.name = "submenu";
        submenuCheckbox.value = `submenu_${i}_${j}`;
        submenuCheckbox.id = `submenu_${i}_${j}`;

        let submenuLabel = document.createElement("label");
        submenuLabel.htmlFor = `submenu_${i}_${j}`;
        submenuLabel.textContent = subitem.text;

        submenuItem.appendChild(submenuCheckbox);
        submenuItem.appendChild(submenuLabel);
        submenuContainer.appendChild(submenuItem);

        submenuCheckbox.addEventListener("change", (e) => {
          updateDropdownState(i);
        });

        submenuCheckboxes.push(submenuContainer);
      });
    }
    submenuCheckboxes.forEach((sc) => {
      menuItemContainer.appendChild(sc);
    });
    let hrContainer = document.createElement("div");
    hrContainer.classList.add("full-width-hr-container");

    let hr = document.createElement("hr");
    hrContainer.appendChild(hr);
    menuItemContainer.appendChild(hrContainer);

    let footer = document.createElement("div");
    footer.classList.add("card-footer");
    let footerLabel = document.createElement("label");
    footerLabel.textContent = "Display menu as Dropdown";
    footerLabel.htmlFor = `dropdown_${i}`;

    let dropdownCheckbox = document.createElement("input");
    dropdownCheckbox.type = "checkbox";
    dropdownCheckbox.name = `dropdown_${i}`;
    dropdownCheckbox.value = `dropdown_${i}`;
    dropdownCheckbox.id = `dropdown_${i}`;
    dropdownCheckbox.disabled = true;

    footer.appendChild(footerLabel);
    footer.appendChild(dropdownCheckbox);
    menuItemContainer.appendChild(footer);

    function updateDropdownState(index) {
      let submenuCheckboxes = Array.from(
        document.querySelectorAll(`input[id^="submenu_${index}_"]`)
      );
      let anySubmenusChecked = submenuCheckboxes.filter((checkbox) => {
        return checkbox.checked;
      });
      let dropdownCheckbox = document.getElementById(`dropdown_${index}`);
      if (anySubmenusChecked.length > 0) {
        dropdownCheckbox.checked = true;
        dropdownCheckbox.disabled = false;
      } else {
        dropdownCheckbox.checked = false;
        dropdownCheckbox.disabled = true;
      }
      let mainCheckbox = document.getElementById(`menu_${index}`);
      if (anySubmenusChecked.length === submenuCheckboxes.length) {
        mainCheckbox.checked = true;
      } else {
        mainCheckbox.checked = false;
      }
    }

    function updateSubmenuState(index) {
      let submenuCheckboxes = Array.from(
        document.querySelectorAll(`input[id^="submenu_${index}_"]`)
      );
      let mainCheckbox = document.getElementById(`menu_${index}`);
      if (mainCheckbox.checked) {
        submenuCheckboxes.forEach((cb) => {
          cb.checked = true;
        });
      } else {
        submenuCheckboxes.forEach((cb) => {
          cb.checked = false;
        });
      }
      updateDropdownState(index);
    }

    if (permission && permission.length > 0) {
      permission.forEach((perm) => {
        if (perm.text === item.text) {
          if (perm.asDropdown) {
            dropdownCheckbox.checked = true;
          }
          if (perm.items && perm.items.length > 0) {
            checkbox.checked = false;
            perm.items.forEach((subPerm) => {
              let submenuCheckbox = document.getElementById(
                `submenu_${i}_${item.items.findIndex(
                  (it) => it.text === subPerm.text
                )}`
              );
              if (submenuCheckbox) {
                submenuCheckbox.checked = true;
              }
            });
            updateDropdownState(i);
          } else {
            checkbox.checked = true;
            updateSubmenuState(i);
          }
        }
      });
    }
  });
  submitButton.style.display = "block";
}

async function submitPermissions() {
  let menuData = [];

  menuItems.forEach((item, i) => {
    let menuCheckbox = document.getElementById(`menu_${i}`);
    let dropdownCheckbox = document.getElementById(`dropdown_${i}`);
    let menuEntry = {
      text: item.text,
      asDropdown: dropdownCheckbox.checked,
      items: [],
    };

    if (item.dropdown && item.items) {
      item.items.forEach((subitem, j) => {
        let submenuCheckbox = document.getElementById(`submenu_${i}_${j}`);
        if (submenuCheckbox.checked) {
          menuEntry.items.push({
            text: subitem.text,
          });
        }
      });
    }

    if (menuCheckbox.checked || menuEntry.items.length > 0) {
      menuData.push(menuEntry);
    }
  });

  try {
    const response = await postCall(
      "/teacher",
      JSON.stringify({
        action: "save_permission",
        permissions: menuData,
        role: roles.value,
        staff_id: 12345,
      })
    );

    const data = response.result.permissions;
    if (response.success) {
      alert(response.message);
      permissionContainer.innerHTML = "";
      submitButton.style.display = "none";
    } else {
      throw new Error(response.message ?? "Unknown error occurred");
    }
  } catch (error) {
    console.error("Error saving permission:", error);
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

document.addEventListener("readystatechange", async function () {
  if (document.readyState === "complete") {
    await getRoles();
  }
});
