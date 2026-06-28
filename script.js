let themeBtn = document.getElementById("themeBtn");
let searchBtn = document.getElementById("searchBtn");
let usernameInput = document.getElementById("username");

let message = document.getElementById("message");
let welcomeBox = document.getElementById("welcomeBox");
let dashboard = document.getElementById("dashboard");
let repoList = document.getElementById("repoList");

themeBtn.onclick = function () {
  document.body.classList.toggle("light");

  if (document.body.classList.contains("light")) {
    themeBtn.innerText = "☀️";
  } else {
    themeBtn.innerText = "🌙";
  }
};

searchBtn.onclick = searchUser;

usernameInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    searchUser();
  }
});

async function searchUser() {
  let username = usernameInput.value.trim();

  if (username === "") {
    showMessage("Please enter a GitHub username", "red");
    return;
  }

  showMessage("Fetching user details...", "#58a6ff");
  welcomeBox.classList.add("hidden");
  dashboard.classList.add("hidden");
  repoList.innerHTML = "";

  try {
    let userResponse = await fetch("https://api.github.com/users/" + username);

    if (userResponse.status === 404) {
      showMessage("User not found! Please check the spelling.", "red");
      return;
    }

    if (!userResponse.ok) {
      showMessage("API error. Try again later.", "red");
      return;
    }

    let user = await userResponse.json();

    let repoResponse = await fetch("https://api.github.com/users/" + username + "/repos?per_page=10&sort=updated");
    let repos = await repoResponse.json();

    showUser(user);
    showRepos(repos);

    dashboard.classList.remove("hidden");
    showMessage("User loaded successfully!", "green");

  } catch (error) {
    showMessage("Network error! Please check your internet connection.", "red");
  }
}

function showUser(user) {
  document.getElementById("avatar").src = user.avatar_url;
  document.getElementById("name").innerText = user.name || user.login;
  document.getElementById("login").innerText = "@" + user.login;
  document.getElementById("bio").innerText = user.bio || "No biography available.";

  document.getElementById("followers").innerText = user.followers;
  document.getElementById("following").innerText = user.following;
  document.getElementById("reposCount").innerText = user.public_repos;

  document.getElementById("company").innerText = user.company || "Not available";
  document.getElementById("location").innerText = user.location || "Not available";

  let blog = document.getElementById("blog");

  if (user.blog) {
    blog.innerText = user.blog;
    blog.href = user.blog.startsWith("http") ? user.blog : "https://" + user.blog;
  } else {
    blog.innerText = "Not available";
    blog.href = "#";
  }

  document.getElementById("profileLink").href = user.html_url;
}

function showRepos(repos) {
  if (repos.length === 0) {
    repoList.innerHTML = "<p>No public repositories found.</p>";
    return;
  }

  repos.forEach(function (repo) {
    let card = document.createElement("div");
    card.className = "repo-card";

    card.innerHTML = `
      <a href="${repo.html_url}" target="_blank">${repo.name}</a>
      <p>${repo.description || "No description provided."}</p>

      <div class="repo-info">
        <span>⭐ ${repo.stargazers_count}</span>
        <span>🍴 ${repo.forks_count}</span>
        <span>${repo.language || "Not specified"}</span>
      </div>
    `;

    repoList.appendChild(card);
  });
}

function showMessage(text, color) {
  message.innerText = text;
  message.style.color = color;
}
