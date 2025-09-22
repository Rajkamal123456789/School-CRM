var loginForm = document.getElementById("login_form");
var userID = document.getElementById("user_id");
var password = document.getElementById("password");
var submitBtn = document.getElementById("form_submit");

var resetForm = document.getElementById("reset_form");
var rfUserId = document.getElementById("rf_user_id");
var newPassword = document.getElementById("new_password");
var confirmPassword = document.getElementById("confirm_password");
var oldPassword = document.getElementById("old_password");
var resetBtn = document.getElementById("reset_button");
var showReset = document.getElementById("show_reset");
var cancelButton = document.getElementById("cancel_button");

let logoutDiv = document.getElementsByClassName("header-logout");

if (logoutDiv.length == 0) {
  let observer = new MutationObserver(() => {
    logoutDiv = document.getElementsByClassName("header-logout");
    if (logoutDiv.length > 0) {
      observer.disconnect();
      logoutDiv[0].style.display = "none";
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });
}
submitBtn.addEventListener("click", () => {
  if (!userID.value || !password.value) {
    alert("Please provide user ID and password");
    return;
  }
  login();
});

showReset.addEventListener("click", () => {
  loginForm.style.display = "none";
  resetForm.style.display = "block";
});

cancelButton.addEventListener("click", () => {
  loginForm.style.display = "block";
  resetForm.style.display = "none";
});

resetBtn.addEventListener("click", () => {
  if (!rfUserId.value || !newPassword.value || !oldPassword.value) {
    alert("Please provide user ID and password");
    return;
  }
  if (newPassword.value == oldPassword.value) {
    alert("Old Password and new password cannot be same");
    return;
  }
  if (newPassword.value !== confirmPassword.value) {
    alert("Passwords do not match");
    return;
  }
  change_password();
});

let user_data = {};
let subjectData = [];
async function login() {
  try {
    let payload = {
      action: "login",
      user_id: sanitizeInput(userID.value),
      password: sanitizeInput(password.value),
    };
    let response = await postCall("/student", JSON.stringify(payload));

    if (response.success && response.result.user_info) {
      user_data = response.result.user_info;
      subjectData = response.result.subject_details || [];
      if (user_data["reset_password"] == "1") {
        loginForm.style.display = "none";
        resetForm.style.display = "block";
      } else if (user_data["reset_password"] == "0") {
        handleLoginSuccess();
      } else {
        alert("Incorrect User ID or Password");
      }
    } else {
      alert("No user found!");
    }
  } catch (err) {
    console.error(err);
    alert(err);
  }
}

function handleLoginSuccess() {
  sessionStorage.setItem("user_data", JSON.stringify(user_data));
  if (subjectData.length > 0) {
    sessionStorage.setItem("subject_data", JSON.stringify(subjectData));
  }
  window.location.href = "welcome.html";
}

async function change_password() {
  try {
    let payload = {
      action: "change_password",
      user_id: sanitizeInput(rfUserId.value),
      new_password: sanitizeInput(newPassword.value),
      old_password: sanitizeInput(oldPassword.value),
    };
    let response = await postCall("/student", JSON.stringify(payload));

    if (response.success) {
      alert(response.message || "Password changed successfully!");
      user_data.reset_password = 0;
      handleLoginSuccess();
    } else {
      throw new Error(response.message || "Error changing password");
    }
  } catch (err) {
    console.error(err);
    alert(err);
  }
}

newPassword.addEventListener("input", () => {
  validatePasswordStrength();
});

function validatePasswordStrength() {
  let curr_password = newPassword.value;
  let conditions = {
    eight_char: {
      test: (value) => value.length >= 8,
      message: "Password should be minimum 8 characters",
    },
    one_symbol: {
      test: (value) => /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(value),
      message: "Should have atleast one symbol",
    },
    one_upper_case: {
      test: (value) => /[A-Z]/.test(value),
      message: "Should have one upper case letter",
    },
    one_lower_case: {
      test: (value) => /[a-z]/.test(value),
      message: "Should have a lower case letter",
    },
    one_number: {
      test: (value) => /[0-9]/.test(value),
      message: "Should have one number",
    },
  };
  Object.entries(conditions).forEach(([id, condition]) => {
    let element = document.getElementById(id);
    let isValid = condition.test(curr_password);
    element.innerHTML = isValid
      ? '<i class="fas fa-check text-success"></i> ' +
        condition.message +
        "<br>"
      : '<i class="fas fa-times text-danger"></i> ' +
        condition.message +
        "<br>";
  });
}
