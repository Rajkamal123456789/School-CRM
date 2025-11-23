var cachedRoles = JSON.parse(sessionStorage.getItem("roles"));

async function fetchRoles() {
  if (cachedRoles == null) {
    const response = await postCall(
      "/teacher",
      JSON.stringify({
        action: "get_roles",
      })
    );
    console.log(response);

    if (response.status == 200) {
      sessionStorage.setItem("roles", JSON.stringify(response.result.roles));
    } else {
      alert("Error occurred while fetching roles.");
      return false;
    }
    return true;
  } else {
    return true;
  }
}
