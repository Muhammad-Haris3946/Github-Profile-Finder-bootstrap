const form = document.getElementById('github-form');
const usernameInput = document.getElementById('username');
const avatar = document.querySelector('img');
const nameEl = document.getElementById('name');
const bioEl = document.getElementById('bio');
const statsEl = document.getElementById('stats');
const reposEl = document.getElementById('repos');
const followersEl = document.getElementById('followers');
const followingEl = document.getElementById('following');
const errorEl = document.getElementById('error');
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const username = usernameInput.value.trim();
  if (!username) return;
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
    nameEl.classList.remove('d-none');
    bioEl.classList.remove('d-none');
    statsEl.classList.remove('d-none');
    errorEl.classList.add('d-none');
  } catch (err) {
    errorEl.textContent = 'User not found';
    errorEl.classList.remove('d-none');
    avatar.src = 'https://via.placeholder.com/120';
    nameEl.classList.add('d-none');
    bioEl.classList.add('d-none');
    statsEl.classList.add('d-none');
  }
});
