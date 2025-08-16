async function handleLogin(event) {
  event.preventDefault();

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();
  const errorMessage = document.getElementById("error-message");

  const response = await fetch("http://localhost:8080/user/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      name: email,
      password: password
    })
  });

  if (response.ok) {
    const user = await response.json();
    alert("Inicio de sesión exitoso");

    localStorage.setItem("user", JSON.stringify(user));

    // Redireccionar
    window.location.href = "Index.html";
  } else {
    errorMessage.textContent = "Correo o contraseña incorrectos";
  }

  return false;
}

  