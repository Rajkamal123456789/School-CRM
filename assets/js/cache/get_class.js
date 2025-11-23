var cachedClass = JSON.parse(sessionStorage.getItem("class"));

async function fetchClass() {
  if (cachedClass == null) {
    const response = await postCall(
      "/student",
      JSON.stringify({
        action: "get_all_cls_sec",
      })
    );
    console.log(response);

    if (response.status == 200) {
      sessionStorage.setItem(
        "class",
        JSON.stringify(response.result.getclssec)
      );
    } else {
      alert("Error occurred while fetching class.");
      return false;
    }
    return true;
  } else {
    return true;
  }
}
