const fileInput = document.getElementById("file_input");
const resultDiv = document.getElementById("result_div");
const resultTable = document.getElementById("result_table");
const uploadButton = document.getElementById("upload_file");
const downloadSampleData = document.getElementById(
  "download_sample_Teacher_Data"
);
let parsedteacherData = null;
const ExpectHeaders = [
  "First Name",
  "Last Name",
  "City",
  "State",
  "Address",
  "Mobile",
  "E-Mail",
  "Year of Experience",
  "Class Levels",
  "Employee Id",
  "Emergency Contact",
  "Blood Group",
  "Date of Joining",
  "Account details",
  "Pf Details",
  "Epf",
  "Esi",
  "Qualifications",
  "Role",
];
uploadButton.addEventListener("click", () => {
  uploadTeacherData();
});

downloadSampleData.addEventListener("click", () => {
  downloadSampleTeacherData();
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
        alert("Invalid file. Please upload a valid Teacher Data Excel file");
        fileInput.value = "";
        resetResult();
        return;
      }
    }
    teacherData(sheetData);
  };
  reader.readAsBinaryString(file);
});

function resetResult() {
  parsedteacherData = null;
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

function teacherData(sheetData) {
  try {
    const headers = sheetData[0];
    const emailIndex = headers.findIndex((h) => h.includes("E-Mail"));
    const clIndex = headers.findIndex((h) => h.includes("Class Levels"));
    const ePhoneIndex = headers.findIndex((h) =>
      h.includes("Emergency Contact")
    );
    const roleIndex = headers.findIndex((h) => h.includes("Role"));
    const dateofJoinIndex = headers.findIndex((h) =>
      h.includes("Date of Joining")
    );
    const mobileIndex = headers.findIndex((h) => h.includes("Mobile"));
    const allowedClasslevels = ["I - V", "VI - XII"];
    const allowedRole = [
      "PGT",
      "TGT",
      "Primary",
      "Nursery",
      "Coordinator",
      "Senior Coordinator",
      "Principal",
    ];
    const emailFormat = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    for (let i = 1; i < sheetData.length; i++) {
      const row = sheetData[i];
      const email = row[emailIndex];
      const class_level = row[clIndex];
      const ephone = row[ePhoneIndex];
      const role = row[roleIndex];
      const mobile = row[mobileIndex];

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

      if (mobile == null || mobile == "" || mobile == "undefined") {
        alert(`Mobile can't be empty. row ${i}`);
        fileInput.value = "";
        return;
      }
      const mobileNumber = mobile.toString();
      if (mobileNumber.length != 10) {
        alert(
          `Mobile Number Should be 10 digit. Error at row ${i} '${mobileNumber}'`
        );
        fileInput.value = "";
        return;
      }

      if (ephone == null || ephone == "" || ephone == "undefined") {
        alert(`Emergency Contact can't be empty. row ${i}`);
        fileInput.value = "";
        return;
      }
      const PhoneNumber = ephone.toString();
      if (PhoneNumber.length != 10) {
        alert(
          `Emergency Phone Number Should be 10 digit. Error at row ${i} '${PhoneNumber}'`
        );
        fileInput.value = "";
        return;
      }

      if (
        class_level == null ||
        class_level == "" ||
        class_level == "undefined"
      ) {
        alert(`Class Level can't be empty. row ${i}`);
        fileInput.value = "";
        return;
      }
      if (!allowedClasslevels.includes(class_level)) {
        alert(`Invalid Class Level value. Error at row ${i} '${class_level}'`);
        fileInput.value = "";
        return;
      }

      if (role == null || role == "" || role == "undefined") {
        alert(`Role can't be empty. row ${i}`);
        fileInput.value = "";
        return;
      }
      if (!allowedRole.includes(String(role))) {
        alert(`Invalid Role. Error at row ${i} '${role}'`);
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
      sheetData[i][dateofJoinIndex] = convertDateToServer(
        sheetData[i][dateofJoinIndex]
      );
    }
    parsedteacherData = sheetDataToObjects(sheetData);
  } catch (error) {
    console.error("Error processing Teacher Data:", error);
    resetResult();
  }
}

async function uploadTeacherData() {
  if (parsedteacherData == null) {
    alert("Please Choose file.");
    return;
  }
  try {
    const out = {
      records: parsedteacherData,
      action: "teacher_bulk_upload",
      staff_id: loggedInUser.user_id,
    };
    let response = await postCall("/teacher", JSON.stringify(out));
    if (response.success) {
      alert(response.message);
      fileInput.value = "";
      resetResult();
      return;
    } else {
      alert(response.message);
      return;
    }
  } catch (error) {
    alert("An error occurred while uploading data: " + error.message);
  }
}

function downloadSampleTeacherData() {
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
    a.download = "sample_teacher_data.xlsx";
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
