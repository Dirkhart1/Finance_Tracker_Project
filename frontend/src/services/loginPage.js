document.getElementById('loginForm').addEventListener('submit', async (event) => {;
    // Prevent the page from refreshing and POST (remove this for when database is made)
    event.preventDefault();

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const message = document.getElementById('message');

    // entries are indeed captured. 
    // TODO : Implement actual login logic with database and authentication


    // Temp code | replace for database authentication
    if (email == "admin" && password == "password") {
        message.textContent = "Login successful!";
        message.style.color = "green";
    } else {
        message.textContent = "Invalid email or password.";
        message.style.color = "red";
    }
});

