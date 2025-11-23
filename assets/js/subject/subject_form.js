let classNum = document.getElementById("classnum");
let formButton = document.getElementById("formButton");
let subjectId = null;

async function populate_subject_form(subject) {
  document.getElementById("subject_name").value = subject.subject;
  document.getElementById("classnum").value = subject.class_name;

  const activeSelect = document.getElementById("active");
  if (activeSelect) {
    activeSelect.value = subject.active ? "1" : "0";
  }
}

async function handle_subject_form_submission() {
  const form = document.getElementById("subjectForm");
  const message = document.getElementById("message");
  const title = document.getElementById("title");

  showOverlay();
  const subject_name = document.getElementById("subject_name").value.trim();
  const classnum = parseInt(document.getElementById("classnum").value);

  if (!subject_name || !classnum) {
    message.style.color = "red";
    message.innerText = "Please fill in all required fields.";
    return;
  }

  const data = {
    action: subjectId ? "update" : "create",
    subject_name,
    classnum,
    user_id: loggedInUser.user_id,
  };

  if (subjectId) {
    data.subject_id = subjectId;
    const activeField = document.getElementById("active");
    if (activeField) {
      data.active = parseInt(activeField.value);
    }
    title.innerText = "Subject Updation Form";
  }

  let response = await postCall("/subject", JSON.stringify(data));
  console.log(response);

  if (response) {
    hideOverlay();
    alert(response.message);
    if (!response.error) {
      form.reset();
    }
  } else {
    hideOverlay();
    alert(response.message);
    return;
  }
}

function populateClassOptions() {
  let defaultOption = document.createElement("option");
  defaultOption.value = "";
  defaultOption.text = "Select Class";
  defaultOption.disabled = true;
  defaultOption.selected = true;
  classNum.appendChild(defaultOption);
  getDistintClass().forEach((classItem) => {
    const option = document.createElement("option");
    option.value = classItem;
    option.text = intToRoman(classItem);
    classNum.appendChild(option);
  });
}

async function initializePage() {
  // Instantiate Model, View, and Controller
  await Promise.all([fetchClass()]);
  hideOverlay();
  populateClassOptions();

  formButton.addEventListener("click", function (event) {
    event.preventDefault();
    handle_subject_form_submission();
  });

  let subject = new URLSearchParams(window.location.search).get("subject");
  subject = subject ? JSON.parse(decodeURIComponent(subject)) : null;
  const activeContainer = document.getElementById("activeContainer");

  if (subject) {
    subjectId = subject.subject_id;
    document.getElementById("title").innerText = "Subject Updation Form";
    formButton.textContent = "Update subject";
    document.getElementById("subject_id").value = subject.subject_id;

    activeContainer.innerHTML = `
        <label>Active:</label>
        <select id="active">
            <option value="1">Yes</option>
            <option value="0">No</option>
        </select>
    `;

    populate_subject_form(subject);
  }
}

document.addEventListener("readystatechange", async () => {
  if (document.readyState === "complete") {
    showOverlay();
    initializePage();
  }
});
