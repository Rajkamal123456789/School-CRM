document.addEventListener("readystatechange", async () => {
  if (document.readyState === "complete") {
    let sideNav = document.getElementById("menu-bar");
    let hidebutton = document.getElementById("navbar_hide");
    if (!sideNav || !hidebutton) {
      let observer = new MutationObserver(() => {
        let updatedSideNav = document.getElementById("menu-bar");
        let updatedHideButton = document.getElementById("navbar_hide");

        if (updatedSideNav && updatedHideButton) {
          observer.disconnect();
          updatedHideButton.addEventListener("click", () => {
            updatedSideNav.style.display =
              updatedSideNav.style.display === "none" ? "flex" : "none";
          });
        }
      });

      observer.observe(document.body, { childList: true, subtree: true });
      return;
    }

    hidebutton.addEventListener("click", () => {
      sideNav.style.display =
        sideNav.style.display === "none" ? "flex" : "none";
    });
  }
});

// ========== Include reusable HTML (e.g., navbar, header, footer) ==========
async function includeHTML(id, file) {
  try {
    const res = await fetch(file);
    const html = await res.text();
    document.getElementById(id).innerHTML = html;
  } catch (err) {
    document.getElementById(id).innerHTML = `<p>Error loading ${file}</p>`;
    console.error("Error including HTML:", file, err);
  }
}

// =============== Fetch Post Call =================
async function postCall(endPoint, data) {
  var myHeaders = new Headers();
  myHeaders.append("Accept", "application/json");
  myHeaders.append("Content-Type", "application/json");

  finalEndPoint = postCallPreProcess(endPoint);

  try {
    const response = await fetch(baseUrl + finalEndPoint, {
      method: "POST",
      headers: myHeaders,
      body: data,
    });
    const responseData = await response.json();
    if (response.status == 200) {
      return responseData;
    } else if (response.status == 401) {
      throw new Error(responseData.result.message ?? "Not Authenticated");
    } else if (response.status == 409) {
      return responseData;
    } else {
      throw new Error(responseData.message ?? "Unknown error occurred");
    }
  } catch (error) {
    alert(error);
    return null;
  }
}

function postCallPreProcess(functionName) {
  // Student functions
  if (functionName == "/student") {
    return studentEndPoint;
  }
  // Subject functions
  else if (functionName == "/subject") {
    return subjectEndPoint;
  }
  // Teacher functions
  else if (functionName == "/teacher") {
    return teacherEndPoint;
  }
  // TODO delete ths later
  else return "";
  // else return mainEndPoint;
}

// ========== Handle browser back/forward navigation ==========
window.addEventListener("popstate", async (event) => {
  const page = event.state?.page || location.pathname.split("/").pop();
  if (page && page !== "welcome.html") {
    try {
      const response = await fetch(page);
      const html = await response.text();
      document.getElementById("content").innerHTML = html;

      if (typeof runPageScript === "function") {
        runPageScript(page);
      }
    } catch (err) {
      document.getElementById("content").innerHTML =
        "<p>Error loading page.</p>";
      console.error("Popstate load error:", err);
    }
  }
});

function sanitizeInput(input) {
  let regex = /[&<>"'/]/g;

  let sanitizedInput = input.replace(regex, function (match) {
    switch (match) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      case "'":
        return "&#x27;";
      case "/":
        return "&#x2F;";
      default:
        return match;
    }
  });

  return sanitizedInput.trim();
}

function showOverlay(content = "Fetching Data. Please Wait.") {
  var isOverlayExists = document.getElementById("overlay");
  if (isOverlayExists) {
    isOverlayExists.parentNode.removeChild(isOverlayExists);
  }

  var overlay = document.createElement("div");
  overlay.id = "overlay";
  overlay.classList.add("overlay");

  var spinner = document.createElement("div");
  spinner.classList.add("spinner");

  var loadingText = document.createElement("h4");
  loadingText.classList.add("loading-text");
  loadingText.textContent = content;

  overlay.appendChild(spinner);
  overlay.appendChild(loadingText);

  var dashboardContent = document.querySelector(".main-content");
  dashboardContent.appendChild(overlay);
  overlay.style.display = "block";
}

function hideOverlay() {
  var overlay = document.getElementById("overlay");
  if (overlay) overlay.parentNode.removeChild(overlay);
}

function romanToInt(roman) {
  const romanMap = {
    I: 1,
    II: 2,
    III: 3,
    IV: 4,
    V: 5,
    VI: 6,
    VII: 7,
    VIII: 8,
    IX: 9,
    X: 10,
    XI: 11,
    XII: 12,
  };
  return romanMap[roman.trim().toUpperCase()] || null;
}

function intToRoman(num) {
  const intMap = {
    1: "I",
    2: "II",
    3: "III",
    4: "IV",
    5: "V",
    6: "VI",
    7: "VII",
    8: "VIII",
    9: "IX",
    10: "X",
    11: "XI",
    12: "XII",
  };
  return intMap[num] || null;
}
