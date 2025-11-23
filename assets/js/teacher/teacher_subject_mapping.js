let title = document.getElementById("title");
let allClasses = [];

function getClassRange(levels) {
  if (!levels) return [1, 12];
  const parts = levels.split("-").map((p) => p.trim());
  if (parts.length !== 2) return [1, 12];
  const start = romanToInt(parts[0]);
  const end = romanToInt(parts[1]);
  return !start || !end ? [1, 12] : [start, end];
}

// async function loadMappedSubjects(employee_id) {
//   try {
//     const response = await postCall(
//       "/teacher",
//       JSON.stringify({
//         action: "get_mapped",
//         employee_id: employee_id,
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

async function loadSubjects(employee_id, classLevel) {
  const [minClass, maxClass] = getClassRange(classLevel);
  showOverlay();
  let response = await postCall(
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
    let filteredClasses = allClasses.filter(
      (cls) => cls.class_name == subject.class_name
    );
    let sections = filteredClasses.map((cls) => cls.section);
    sections.sort();

    const card = document.createElement("div");
    card.className = "subject-card";
    const sectionGroupId = `section-${subject.subject_id}`;

    let alreadyAssigned = JSON.parse(subject.already_assigned || "[]");

    const checkboxes = sections
      .map((section) => {
        let assignedEntry = alreadyAssigned.find(
          (entry) => entry.section === section
        );

        if (assignedEntry) {
          if (parseInt(assignedEntry.employee_id) === parseInt(employee_id)) {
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
                    <strong>${subject.subject}</strong> (Class ${subject.class_name})
                </div>
                <div class="section-checkboxes" id="${sectionGroupId}">
                    ${checkboxes}
                </div>
                <button onclick="mapSubject(${employee_id}, ${subject.subject_id},${subject.class_name})">
                    Add
                </button>
            `;
    container.appendChild(card);

    hideOverlay();
  });

  if (!container.children.length) {
    container.innerHTML = "<p>No subjects found for these class levels.</p>";
  }
}

async function mapSubject(employeeId, subjectId, clsName) {
  const sectionContainer = document.getElementById(`section-${subjectId}`);
  if (!sectionContainer) {
    console.error(`Section container for subject ID ${subjectId} not found.`);
    return;
  }

  const selectedCheckboxes = Array.from(
    sectionContainer.querySelectorAll('input[type="checkbox"]:checked')
  );

  const selectedSections = selectedCheckboxes.map((cb) => cb.value);

  let subject = subjectData.find((s) => s.subject_id === subjectId);
  if (!subject) {
    console.error(`Subject with ID ${subjectId} not found.`);
    return;
  }

  const prevAssigned = JSON.parse(subject.already_assigned || "[]")
    .filter((entry) => parseInt(entry.employee_id) === parseInt(employeeId))
    .map((entry) => entry.section);

  const addedClassIDs = allClasses
    .filter(
      (classObj) =>
        Number(classObj.class_name) === clsName &&
        selectedSections.includes(classObj.section) &&
        !prevAssigned.includes(classObj.section)
    )
    .map((classObj) => classObj.class_id);

  const prevClassIDS = allClasses
    .filter(
      (classObj) =>
        Number(classObj.class_name) === clsName &&
        prevAssigned.includes(classObj.section)
    )
    .map((classObj) => classObj.class_id);

  const removedClassIDS = prevClassIDS.filter(
    (id) =>
      !selectedSections.includes(
        allClasses.find((c) => c.class_id === id)?.section
      )
  );

  if (addedClassIDs.length === 0 && removedClassIDS.length === 0) {
    alert("No changes in sections.");
    return;
  }

  // Debugging log statements (optional)
  console.log("Added Class IDs:", addedClassIDs);
  console.log("Removed Class IDs:", removedClassIDS);
  console.log("Previous Assigned Sections:", prevAssigned);

  //   const sectionContainer = document.getElementById(`section-${subjectId}`);
  //   const selectedCheckboxes = Array.from(
  //     sectionContainer.querySelectorAll('input[type="checkbox"]:checked')
  //   );
  //   const selectedSections = selectedCheckboxes.map((cb) => cb.value);

  //   let subject = subjectData.find((s) => s.subject_id === subjectId);
  //   let prevAssigned = JSON.parse(subject?.already_assigned || "[]")
  //     .filter((entry) => parseInt(entry.employee_id) === parseInt(employeeId))
  //     .map((entry) => entry.section);

  //   const addedClassIDs = allClasses
  //     .filter(
  //       (c) =>
  //         Number(c.class_name) === clsName &&
  //         selectedSections.includes(c.section) &&
  //         !prevAssigned.includes(c.section)
  //     )
  //     .map((c) => c.class_id);
  //   console.log(subjectData);

  //   console.log(prevAssigned);

  //   let prevClassIDS = allClasses
  //     .filter(
  //       (c) =>
  //         Number(c.class_name) === clsName && prevAssigned.includes(c.section)
  //     )
  //     .map((c) => c.class_id);
  //   console.log(prevClassIDS);
  //   const removedClassIDS = prevClassIDS.filter(
  //     (id) => !addedClassIDs.includes(id)
  //   );

  //   if (addedClassIDs.length === 0 && removedClassIDS.length === 0) {
  //     alert("No changes in sections.");
  //     return;
  //   }
  //   console.log(addedClassIDs, removedClassIDS);
  //   return;
  showOverlay();
  let response = await postCall(
    "/teacher",
    JSON.stringify({
      action: "mapping_subject",
      employee_id: employeeId,
      subject_id: subjectId,
      class_id: addedClassIDs,
      removed_class_ids: removedClassIDS,
      user_id: loggedInUser.user_id,
    })
  );
  hideOverlay();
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
            removedClassIDS.includes(entry.class_id) &&
            parseInt(entry.employee_id) === parseInt(employeeId)
          )
      );

      addedClassIDs.forEach((cid) => {
        let sec = allClasses.find((c) => c.class_id === cid)?.section;
        alreadyAssigned.push({
          section: sec,
          employee_id: employeeId,
          class_id: cid,
        });
      });

      subjectData[subjectIndex].already_assigned =
        JSON.stringify(alreadyAssigned);
    }
  } else {
    alert(response.error || "Failed to update mapping.");
  }
}

async function initializePage() {
  await Promise.all([fetchClass()]);

  allClasses = sessionStorage.getItem("class");
  allClasses = allClasses ? JSON.parse(allClasses) : [];

  const urlParams = new URLSearchParams(window.location.search);
  const employee_id = urlParams.get("employee_id");
  const classLevels = urlParams.get("class_levels");
  const employeeName = urlParams.get("employee_name");

  title.textContent = `Map Subjects to ${decodeURIComponent(employeeName)}`;

  loadSubjects(employee_id, classLevels);
}

document.addEventListener("readystatechange", async () => {
  if (document.readyState === "complete") {
    showOverlay();
    initializePage();
  }
});
