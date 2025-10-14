const fileInput = document.getElementById("file_input");
const resultDiv = document.getElementById("result_div");
const resultTable = document.getElementById("result_table");
const uploadButton = document.getElementById("upload_file");
const downloadSampleData = document.getElementById(
  "download_sample_Student_Data"
);
let parsedstudentData = null;
const ExpectHeaders = [
  "Admission No",
  "Name",
  "Gender",
  "DOB",
  "Age",
  "E-mail",
  "Class",
  "Section",
  "Blood Group",
  "Father Phone",
  "Mother Phone",
  "Emergency Contact",
  "Father E-mail",
  "Mother E-mail",
  "Emis",
  "Aadhar",
  "Language 2",
  "Language 3",
  "Enrichment",
  "CCA",
  "House",
];

uploadButton.addEventListener("click", () => {
  uploadStudentData();
});

downloadSampleData.addEventListener("click", () => {
  downloadSampleStudentData();
});

fileInput.addEventListener("change", (event) => {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    const workbook = XLSX.read(e.target.result, { type: "binary" });
    const worksheet = workbook.Sheets[workbook.SheetNames[0]];
    const sheetData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
    for (let col in ExpectHeaders) {
      if (!sheetData[0].includes(ExpectHeaders[col])) {
        alert("Invalid file. Please upload a valid Student Data Excel file");
        fileInput.value = "";
        resetResult();
        return;
      }
    }
    studentData(sheetData);
  };
  reader.readAsBinaryString(file);
});
function resetResult() {
  parsedstudentData = null;
  resultDiv.style.display = "none";
  resultTable.innerHTML = "";
}

function showTable(Data) {
  if (!Data || Data.length === 0) {
    resetResult();
    return;
  }
  resultDiv.style.display = "block";
  resultTable.style.display = "block";
  const headers = Object.keys(Data[0]);
  const thead = document.createElement("thead");
  const headerRow = document.createElement("tr");
  headers.forEach((header) => {
    const th = document.createElement("th");
    th.textContent = header.charAt(0).toUpperCase() + header.slice(1);
    headerRow.appendChild(th);
  });
  thead.appendChild(headerRow);
  resultTable.appendChild(thead);
  const tbody = document.createElement("tbody");
  Data.forEach((Data) => {
    const row = document.createElement("tr");
    headers.forEach((key) => {
      const td = document.createElement("td");
      td.textContent = Data[key] !== undefined ? Data[key] : "";
      row.appendChild(td);
    });
    tbody.appendChild(row);
  });
  resultTable.appendChild(tbody);
}

function sheetDataToObjects(sheetData) {
  const headers = sheetData[0].map((h) => String(h).toLowerCase());
  const records = sheetData.slice(1).map((row) => {
    const obj = {};
    headers.forEach((header, idx) => {
      obj[header] = row[idx];
    });
    return obj;
  });
  return records;
}

function convertDateToServer(date) {
  try {
    const format = "YYYY-MM-DD";
    var date1 = moment(date, "DD-MM-YYYY").format(format);
    return date1;
  } catch (error) {
    console.error(error);
    alert("Error");
  }
}

function studentData(sheetData) {
  try {
    const headers = sheetData[0];
    const genderIndex = headers.findIndex((h) => h.includes("Gender"));
    const classIndex = headers.findIndex((h) => h.includes("Class"));
    const secIndex = headers.findIndex((h) => h.includes("Section"));
    const eIndex = headers.findIndex((h) => h.includes("E-mail"));
    const ePhoneIndex = headers.findIndex((h) =>
      h.includes("Emergency Contact")
    );
    const enrIndex = headers.findIndex((h) => h.includes("Enrichment"));
    const ccaIndex = headers.findIndex((h) => h.includes("CCA"));
    const houseIndex = headers.findIndex((h) => h.includes("House"));
    const dobIndex = headers.findIndex((h) => h.includes("DOB"));

    const allowedGender = ["Male", "Female", "Other"];
    const allowedSections = ["A", "B", "C"];

    const allowedClasslevels = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

    const allowedEnrichmentsFor1to5 = [
      "Athletics",
      "Basketball",
      "Gymnastics",
      "Karate",
      "Skating",
    ];

    const allowedEnrichmentsFor6to12 = [
      "Athletics",
      "Basketball",
      "Volleyball",
      "Tennis",
      "Football",
      "Throwball",
    ];

    const allowedCCA = [
      "ECO Club",
      "Literary Club",
      "Math and Science Club",
      "Origami Club",
      "Fine Arts Club",
      "GK Club",
      "Singing",
      "Guitar",
      "Keyboard",
      "Dance",
      "Art Expression",
      "None",
    ];
    const allowedHouses = ["Sky", "Sun", "Earth", "Fire"];

    const emailFormat = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    for (let i = 1; i < sheetData.length; i++) {
      const row = sheetData[i];
      const gender = row[genderIndex];
      const classVal = row[classIndex];
      const section = row[secIndex];
      const email = row[eIndex];
      const ephone = row[ePhoneIndex];
      const enrichment = row[enrIndex];
      const cca = row[ccaIndex];
      const house = row[houseIndex];

      if (gender == null || gender == "" || gender == "undefined") {
        alert(`Gender can't be empty. row ${i}`);
        fileInput.value = "";
        return;
      }
      if (!allowedGender.includes(String(gender))) {
        alert(`Gender Error at row ${i} '${gender}'`);
        fileInput.value = "";
        return;
      }
      if (classVal == null || classVal == "" || classVal == "undefined") {
        alert(`Class can't be empty. row ${i}`);
        fileInput.value = "";
        return;
      }
      if (!allowedClasslevels.includes(classVal)) {
        alert(`Invalid Class Level value. Error at row ${i} '${classVal}'`);
        fileInput.value = "";
        return;
      }
      if (section == null || section == "" || section == "undefined") {
        alert(`Section can't be empty. row ${i}`);
        fileInput.value = "";
        return;
      }
      if (!allowedSections.includes(String(section))) {
        alert(`Invalid Section value. Error at row ${i} '${section}'`);
        fileInput.value = "";
        return;
      }
      if (email == null || email == "" || email == "undefined") {
        alert(`Email can't be empty. row ${i}`);
        fileInput.value = "";
        return;
      }
      if (email && !emailFormat.test(email)) {
        alert(`Invalid Email format. Error at row ${i} '${email}'`);
        fileInput.value = "";
        return;
      }
      if (ephone == null || ephone == "" || ephone == "undefined") {
        alert(`Emergency Contact can't be empty. row ${i}`);
        fileInput.value = "";
        return;
      }
      const PhoneNumber = ephone.toString();
      if (PhoneNumber.length !== 10) {
        alert(`Phone Number Should be 10 digit. row ${i}`);
        fileInput.value = "";
        return;
      }
      if (enrichment == "" || enrichment == "undefined" || enrichment == null) {
        alert(`Enrichment can't be empty. row ${i}`);
        fileInput.value = "";
        return;
      }
      if (
        classVal >= 1 &&
        classVal <= 5 &&
        !allowedEnrichmentsFor1to5.includes(String(enrichment))
      ) {
        alert(`Invalid Enrichment value. Error at row ${i} '${enrichment}'`);
        fileInput.value = "";
        return;
      }
      if (
        classVal >= 6 &&
        classVal <= 12 &&
        !allowedEnrichmentsFor6to12.includes(String(enrichment))
      ) {
        alert(`Invalid Enrichment value. Error at row ${i} '${enrichment}'`);
        fileInput.value = "";
        return;
      }

      if (cca == "" || cca == "undefined" || cca == null) {
        alert(`CCA can't be empty. row ${i}`);
        fileInput.value = "";
        return;
      }
      if (!allowedCCA.includes(String(cca))) {
        alert(`Invalid CCA value. Error at row ${i} '${cca}'`);
        fileInput.value = "";
        return;
      }
      if (house == "" || house == "undefined" || house == null) {
        alert(`House can't be empty. row ${i}`);
        fileInput.value = "";
        return;
      }
      if (!allowedHouses.includes(String(house))) {
        alert(`Invalid House value. Error at row ${i} '${house}'`);
        fileInput.value = "";
        return;
      }
    }

    if (sheetData.length <= 1) {
      alert(`The file is empty`);
      fileInput.value = "";
      resetResult();
      return;
    }

    showTable(sheetDataToObjects(sheetData));
    for (let i = 1; i < sheetData.length; i++) {
      sheetData[i][dobIndex] = convertDateToServer(sheetData[i][dobIndex]);
    }
    parsedstudentData = sheetDataToObjects(sheetData);
  } catch (error) {
    console.error("Error processing student records:", error);
    resetResult();
  }
}
async function uploadStudentData() {
  if (parsedstudentData == null) {
    alert("Please Choose file");
    return;
  }

  try {
    const out = {
      records: parsedstudentData,
      action: "student_bulk_upload",
      staff_id: loggedInUser.user_id,
    };
    let response = await postCall("/student", JSON.stringify(out));

    if (response.success) {
      alert(response.message);
      fileInput.value = "";
      resetResult();
      return;
    } else {
      alert(response.message);
      fileInput.value = "";
      resetResult();
      return;
    }
  } catch (error) {
    alert("An error occurred while uploading data: " + error.message);
  }
}

function downloadSampleStudentData() {
  try {
    const sampleData = [ExpectHeaders];
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.aoa_to_sheet(sampleData);
    XLSX.utils.book_append_sheet(workbook, worksheet, "Sample");
    const xlsFile = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
    const blob = new Blob([xlsFile], { type: "application/octet-stream" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sample_student_data.xlsx";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error(
      "An error occurred during the Excel file download process:",
      error
    );
  }
}
