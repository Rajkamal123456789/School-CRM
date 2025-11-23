class TableStructure {
  constructor(data, colSpan, rowSpan, classes, style, attributes) {
    this.data = data;
    this.colSpan = colSpan ?? "";
    this.rowSpan = rowSpan ?? "";
    this.classes = classes ?? "";
    this.style = style ?? "";
    this.attributes = attributes ?? "";
  }
}

function isExists(key, array, searchString) {
  for (let obj in array) {
    if (array[obj][searchString] == key) {
      return true;
    }
  }
  return false;
}

function displayResult(tableData, element) {
  element.innerHTML = "";
  let thead = document.createElement("thead");
  tableData.tableHeader.forEach((row) => {
    let tr = document.createElement("tr");
    row.forEach((cell) => {
      let th = document.createElement("th");
      if (cell.rowSpan !== "") {
        th.rowSpan = cell.rowSpan;
      }
      if (cell.colSpan !== "") {
        th.colSpan = cell.colSpan;
      }
      th.innerHTML = cell.data;
      th.className = cell.classes;
      th.style.cssText = cell.style;
      th.attributes = cell.attributes;
      tr.appendChild(th);
    });
    thead.appendChild(tr);
  });
  let tbody = document.createElement("tbody");
  tableData.tableBody.forEach((row) => {
    let tr = document.createElement("tr");
    row.forEach((cell) => {
      let td = document.createElement("td");
      if (cell.rowSpan !== "") {
        td.rowSpan = cell.rowSpan;
      }
      if (cell.colSpan !== "") {
        td.colSpan = cell.colSpan;
      }
      td.innerHTML = cell.data;
      td.className = cell.classes;
      td.style.cssText = cell.style;
      td.attributes = cell.attributes;
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });
  element.appendChild(thead);
  element.appendChild(tbody);
}

function createButton(
  data,
  attributes,
  buttonClass,
  icon,
  isTextButton = false
) {
  if (!isTextButton) {
    return (
      '<button class="btn btn-primary ' +
      buttonClass +
      '" ' +
      attributes +
      " data-full=" +
      encodeURIComponent(JSON.stringify(data)) +
      '><i class="' +
      icon +
      '"></i></button>'
    );
  } else {
    return (
      '<button class="btn btn-primary ' +
      buttonClass +
      '" ' +
      attributes +
      " data-full=" +
      encodeURIComponent(JSON.stringify(data)) +
      ">" +
      icon +
      "</button>"
    );
  }
}

function getClass() {
  const select = document.getElementById("class");
  for (let i = 1; i <= 12; i++) {
    const option = document.createElement("option");
    option.value = i;
    option.textContent = i;
    select.appendChild(option);
  }
}

function getSection() {
  const select = document.getElementById("section");
  const sections = ["A", "B", "C"];

  sections.forEach((section) => {
    const option = document.createElement("option");
    option.value = section;
    option.textContent = section;
    select.appendChild(option);
  });
}

function getClassSectionId(classValue, sectionValue) {
  let classsecAllowed = JSON.parse(sessionStorage.getItem("class"));
  for (let obj in classsecAllowed) {
    if (
      classsecAllowed[obj]["class_name"] == classValue &&
      classsecAllowed[obj]["section"] == sectionValue
    ) {
      return classsecAllowed[obj]["class_id"];
    }
  }
}

function getDistintClass() {
  let classsecAllowed = JSON.parse(sessionStorage.getItem("class"));
  let classList = new Set();
  for (let obj in classsecAllowed) {
    classList.add(classsecAllowed[obj]["class_name"]);
  }
  classList = Array.from(classList).sort((a, b) => a - b);
  return classList;
}
