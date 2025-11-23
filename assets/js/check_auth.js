const loggedInUser = JSON.parse(sessionStorage.getItem("user_data"));

console.log("loggedInuser:",loggedInUser);


// if (!loggedInUser) {
//   window.location.href = "login.html";
// }

if (loggedInUser.permissions == null || loggedInUser.permissions == undefined) {
  loggedInUser.permissions = [];
} else {
  loggedInUser.permissions = JSON.parse(loggedInUser.permissions.split(","));
}

if (loggedInUser.permissions.length == 0) {
  alert("You do not have the required permissions to access this page.");
  window.location.href = "login.html";
}

let menuBar = document.getElementById("menu-bar");
let allowedUrls = [];

if (!menuBar) {
  let observer = new MutationObserver(() => {
    menuBar = document.getElementById("menu-bar");
    if (menuBar) {
      observer.disconnect();
      generateMenu(loggedInUser.permissions);
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });
}

function generateMenu(permissions) {
  menuBar.innerHTML = "";
  permissions.forEach((permission) => {
    let menuItem = menuItems.find((mi) => mi.text === permission.text);

    if (menuItem) {
      permission.items.forEach((subitem) => {
        let submenuItem = menuItem.items.find((it) => it.text === subitem.text);

        if (submenuItem) {
          if (submenuItem.href != "/teacher_subject_mapping.html") {
            let link = document.createElement("a");
            link.href = submenuItem.href;
            link.innerText = submenuItem.text;
            menuBar.appendChild(link);
          }
          allowedUrls.push(submenuItem.href);
        }
      });
    }
  });

  // Check if current page is allowed
  let currentPath = window.location.pathname;
  if (!allowedUrls.includes(currentPath)) {
    window.location.href =
      allowedUrls.length > 0 ? allowedUrls[0] : "login.html";
  }
}

function logout() {
  sessionStorage.removeItem("user_data");
  window.location.href = "login.html";
}
