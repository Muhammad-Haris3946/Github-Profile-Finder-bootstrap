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
const repoSearchInput = document.getElementById('repoSearch');
const languageFilter = document.getElementById('languageFilter');
const historyList = document.getElementById('historyList');
const clearHistoryBtn = document.getElementById('clearHistory');
const prevPageBtn = document.getElementById('prevPage');
const nextPageBtn = document.getElementById('nextPage');

let currentRepos = [];
let filteredRepos = [];
let searchHistory = JSON.parse(localStorage.getItem('searchHistory')) || [];
let currentPage = 1;
const reposPerPage = 5;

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

    statsEl.classList.remove('d-none');
    errorEl.classList.add('d-none');

    repoSearchInput.value = '';
    languageFilter.value = 'all';

    addToHistory(username);

    const reposRes = await fetch(data.repos_url);
    currentRepos = reposRes.ok ? (await reposRes.json()).sort((a, b) => b.stargazers_count - a.stargazers_count) : [];
    populateLanguages(currentRepos);

    currentPage = 1;
    applyFilters();
  } catch (err) {
    showError(err.message);
    resetUI();
  }
});

repoSearchInput.addEventListener('input', () => { currentPage = 1; applyFilters(); });
languageFilter.addEventListener('change', () => { currentPage = 1; applyFilters(); });

prevPageBtn.addEventListener('click', () => { currentPage--; applyFilters(); });
nextPageBtn.addEventListener('click', () => { currentPage++; applyFilters(); });


clearHistoryBtn.addEventListener('click', () => {
  searchHistory = [];
  localStorage.removeItem('searchHistory');
  renderHistory();
});

function applyFilters() {
  filteredRepos = currentRepos;

  const query = repoSearchInput.value.toLowerCase();
  const lang = languageFilter.value;

  if (query) filteredRepos = filteredRepos.filter(r => r.name.toLowerCase().includes(query));
  if (lang !== 'all') filteredRepos = filteredRepos.filter(r => r.language === lang);

  renderRepos();
}


function renderRepos() {
  repoList.innerHTML = '';
  const totalPages = Math.ceil(filteredRepos.length / reposPerPage);
  const start = (currentPage - 1) * reposPerPage;
  const end = start + reposPerPage;

  filteredRepos.slice(start, end).forEach(repo => {
    const li = document.createElement('li');
    li.className = 'list-group-item';
    li.innerHTML = `<a href="${repo.html_url}" target="_blank">${repo.name}</a>
                    <div class="small text-muted">⭐ ${repo.stargazers_count} | ${repo.language || 'N/A'}</div>`;
    repoList.appendChild(li);
  });

  prevPageBtn.disabled = currentPage <= 1;
  nextPageBtn.disabled = currentPage >= totalPages || totalPages === 0;
}


function populateLanguages(repos) {
  languageFilter.innerHTML = '<option value="all">All Languages</option>';
  [...new Set(repos.map(r => r.language).filter(Boolean))].forEach(lang => {
    const option = document.createElement('option');
    option.value = lang;
    option.textContent = lang;
    languageFilter.appendChild(option);
  });
}

function showLoading(msg) { errorEl.textContent = msg; errorEl.classList.remove('d-none'); }
function showError(msg) { errorEl.textContent = msg; errorEl.classList.remove('d-none'); }
function resetUI() {
  avatar.src = 'https://via.placeholder.com/120';
  statsEl.classList.add('d-none');
  repoList.innerHTML = '';
  prevPageBtn.disabled = true;
  nextPageBtn.disabled = true;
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
    li.textContent = user;
    li.onclick = () => { usernameInput.value = user; form.dispatchEvent(new Event('submit')); };
    historyList.appendChild(li);
  });
}
