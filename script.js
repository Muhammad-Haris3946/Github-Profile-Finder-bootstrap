const form = document.getElementById('github-form');
const usernameInput = document.getElementById('username');
const avatar = document.getElementById('avatar');
const nameEl = document.getElementById('name');
const bioEl = document.getElementById('bio');
const statsEl = document.getElementById('stats');
const reposEl = document.getElementById('repos');
const followersEl = document.getElementById('followers');
const followingEl = document.getElementById('following');
const errorEl = document.getElementById('error');
const profileLink = document.getElementById('profileLink');
const repoList = document.getElementById('repoList');
const toggleBtn = document.getElementById('toggleRepos');

const historyList = document.getElementById('historyList');
const clearHistoryBtn = document.getElementById('clearHistory');

let showAllRepos = false;
let currentRepos = [];
let searchHistory = JSON.parse(localStorage.getItem('searchHistory')) || [];

renderHistory();

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const username = usernameInput.value.trim();
  if (!username) return;

  showLoading('Loading profile...');

  try {
    const res = await fetch(`https://api.github.com/users/${username}`);
    if (!res.ok) throw new Error('User not found');

    const data = await res.json();

    avatar.src = data.avatar_url;
    nameEl.textContent = data.login;
    bioEl.textContent = data.bio || 'No bio available';
    reposEl.textContent = `${data.public_repos} Repos`;
    followersEl.textContent = `${data.followers} Followers`;
    followingEl.textContent = `${data.following} Following`;
    profileLink.href = data.html_url;

    nameEl.classList.remove('d-none');
    bioEl.classList.remove('d-none');
    statsEl.classList.remove('d-none');

    hideLoading();
    addToHistory(username);
    fetchRepos(data.repos_url);

    window.scrollTo({ top: 0, behavior: 'smooth' });

  } catch (err) {
    showError(err.message);
    resetUI();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
});

toggleBtn.addEventListener('click', () => {
  showAllRepos = !showAllRepos;
  renderRepos();
});

clearHistoryBtn.addEventListener('click', () => {
  searchHistory = [];
  localStorage.removeItem('searchHistory');
  renderHistory();
});

async function fetchRepos(url) {
  repoList.innerHTML = '';
  toggleBtn.classList.add('d-none');
  showAllRepos = false;

  const res = await fetch(url);
  const repos = await res.json();

  if (repos.length === 0) {
    repoList.innerHTML = '<li class="list-group-item">No repositories found</li>';
    return;
  }

  currentRepos = sortReposByStars(repos);
  renderRepos();
}

function renderRepos() {
  repoList.innerHTML = '';
  const limit = showAllRepos ? currentRepos.length : 5;

  currentRepos.slice(0, limit).forEach(repo => {
    const li = document.createElement('li');
    li.className = 'list-group-item';
    li.innerHTML = `
      <a href="${repo.html_url}" target="_blank" class="text-decoration-none fw-semibold">
        ${repo.name}
      </a>
      <div class="small text-muted">
        ⭐ ${repo.stargazers_count} | 🧠 ${repo.language || 'N/A'}
      </div>
    `;
    repoList.appendChild(li);
  });

  if (currentRepos.length > 5) {
    toggleBtn.classList.remove('d-none');
    toggleBtn.textContent = showAllRepos ? 'Show Less' : 'Show More';
  }
}

function sortReposByStars(repos) {
  return repos.sort((a, b) => b.stargazers_count - a.stargazers_count);
}

function showLoading(message) {
  errorEl.textContent = message;
  errorEl.classList.remove('d-none');
}

function hideLoading() {
  errorEl.classList.add('d-none');
}

function showError(message) {
  errorEl.textContent = message;
  errorEl.classList.remove('d-none');
}

function resetUI() {
  avatar.src = 'https://via.placeholder.com/120';
  nameEl.classList.add('d-none');
  bioEl.classList.add('d-none');
  statsEl.classList.add('d-none');
  repoList.innerHTML = '';
  toggleBtn.classList.add('d-none');
}

function addToHistory(username) {
  if (!searchHistory.includes(username)) {
    searchHistory.unshift(username);
    if (searchHistory.length > 5) searchHistory.pop();
    localStorage.setItem('searchHistory', JSON.stringify(searchHistory));
    renderHistory();
  }
}

function renderHistory() {
  historyList.innerHTML = '';
  searchHistory.forEach(user => {
    const li = document.createElement('li');
    li.className = 'list-group-item list-group-item-action';
    li.style.cursor = 'pointer';
    li.textContent = user;
    li.addEventListener('click', () => {
      usernameInput.value = user;
      form.dispatchEvent(new Event('submit'));
    });
    historyList.appendChild(li);
  });
}
