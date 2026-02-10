const form=document.getElementById('github-form')
const usernameInput=document.getElementById('username')
const avatar=document.getElementById('avatar')
const nameEl=document.getElementById('name')
const bioEl=document.getElementById('bio')
const statsEl=document.getElementById('stats')
const reposEl=document.getElementById('repos')
const followersEl=document.getElementById('followers')
const followingEl=document.getElementById('following')
const errorEl=document.getElementById('error')
const loader=document.getElementById('loader')
const retryContainer=document.getElementById('retryContainer')
const retryBtn=document.getElementById('retryBtn')
const profileLink=document.getElementById('profileLink')
const repoList=document.getElementById('repoList')
const topRepos=document.getElementById('topRepos')
const repoSearch=document.getElementById('repoSearch')
const languageFilter=document.getElementById('languageFilter')
const historyList=document.getElementById('historyList')
const clearHistory=document.getElementById('clearHistory')
const prevPage=document.getElementById('prevPage')
const nextPage=document.getElementById('nextPage')
const repoDrawer=document.getElementById('repoDrawer')
const repoTitle=document.getElementById('repoTitle')
const repoDetails=document.getElementById('repoDetails')
const profileLoader=document.getElementById('profileLoader')
const searchBtn=form.querySelector('button')

const toastEl=document.getElementById('appToast')
const toastMsg=document.getElementById('toastMsg')
const toast=new bootstrap.Toast(toastEl)
const offcanvas=new bootstrap.Offcanvas(repoDrawer)

let repos=[]
let filtered=[]
let page=1
const perPage=5
let history=JSON.parse(localStorage.getItem('searchHistory'))||[]
let lastUser=""

renderHistory()

function showToast(msg,type='primary'){
    toastEl.className=`toast align-items-center text-bg-${type} border-0`
    toastMsg.textContent=msg
    toast.show()
}

function resetProfileUI(){
    avatar.src='https://via.placeholder.com/120'
    nameEl.textContent='Loading...'
    bioEl.textContent=''
    statsEl.classList.add('d-none')
}

async function fetchUser(user){
    loader.classList.remove('d-none')
    profileLoader.classList.remove('d-none')
    errorEl.classList.add('d-none')
    retryContainer.classList.add('d-none')
    searchBtn.disabled=true
    prevPage.disabled=true
    nextPage.disabled=true

    resetProfileUI()
    showRepoSkeleton()

    try{
        const res=await fetch(`https://api.github.com/users/${user}`)

        if(res.status===403) throw new Error('RATE_LIMIT')
        if(!res.ok) throw new Error('NOT_FOUND')

        const data=await res.json()

        avatar.src=data.avatar_url
        nameEl.textContent=data.login
        bioEl.textContent=data.bio||'No bio available'
        reposEl.textContent=data.public_repos+' Repos'
        followersEl.textContent=data.followers+' Followers'
        followingEl.textContent=data.following+' Following'
        profileLink.href=data.html_url
        statsEl.classList.remove('d-none')

        addHistory(user)
        showToast('Profile loaded','success')

        const r=await fetch(data.repos_url)
        if(r.status===403) throw new Error('RATE_LIMIT')

        repos=(await r.json()).sort((a,b)=>b.stargazers_count-a.stargazers_count)

        page=1
        populateLanguages()
        applyFilters()
        renderTopRepos()

    }catch(err){
        resetUI()

        if(err.message==='RATE_LIMIT'){
            errorEl.textContent='GitHub API rate limit exceeded. Please try again later.'
            showToast('API rate limit exceeded','warning')
        }else{
            errorEl.textContent='User not found'
            retryContainer.classList.remove('d-none')
            showToast('User not found','danger')
        }

        errorEl.classList.remove('d-none')
    }

    loader.classList.add('d-none')
    profileLoader.classList.add('d-none')
    searchBtn.disabled=false
}

form.addEventListener('submit',e=>{
    e.preventDefault()
    const user=usernameInput.value.trim()
    if(!user) return
    lastUser=user
    fetchUser(user)
})

retryBtn.addEventListener('click',()=>{
    if(lastUser) fetchUser(lastUser)
})

repoSearch.addEventListener('input',()=>{
    page=1
    applyFilters()
})

languageFilter.addEventListener('change',()=>{
    page=1
    applyFilters()
})

prevPage.addEventListener('click',()=>{
    if(page>1){
        page--
        render()
    }
})

nextPage.addEventListener('click',()=>{
    if(page<Math.ceil(filtered.length/perPage)){
        page++
        render()
    }
})

clearHistory.addEventListener('click',()=>{
    history=[]
    localStorage.clear()
    renderHistory()
    showToast('History cleared','warning')
})

function applyFilters(){
    filtered=[...repos]
    if(repoSearch.value){
        filtered=filtered.filter(r=>r.name.toLowerCase().includes(repoSearch.value.toLowerCase()))
    }
    if(languageFilter.value!=='all'){
        filtered=filtered.filter(r=>r.language===languageFilter.value)
    }
    render()
}

function render(){
    repoList.innerHTML=''
    const start=(page-1)*perPage
    filtered.slice(start,start+perPage).forEach(r=>{
        const li=document.createElement('li')
        li.className='list-group-item d-flex justify-content-between align-items-start'
        li.innerHTML=`
        <div>
            <strong>${r.name}</strong>
            <div class="small text-muted">
                <span class="badge rounded-pill bg-secondary">⭐ ${r.stargazers_count}</span>
                ${r.language||'N/A'}
            </div>
        </div>
        <button class="btn btn-sm btn-outline-primary view-repo" data-repo="${r.full_name}">
            View
        </button>`
        repoList.appendChild(li)
    })
    prevPage.disabled=page===1
    nextPage.disabled=page>=Math.ceil(filtered.length/perPage)
}

function renderTopRepos(){
    topRepos.innerHTML=''
    repos.slice(0,5).forEach(r=>{
        const li=document.createElement('li')
        li.className='list-group-item d-flex justify-content-between'
        li.innerHTML=`
        <strong>${r.name}</strong>
        <span class="badge rounded-pill bg-secondary">⭐ ${r.stargazers_count}</span>`
        topRepos.appendChild(li)
    })
}

repoList.addEventListener('click',async e=>{
    const btn=e.target.closest('.view-repo')
    if(!btn) return

    repoTitle.textContent='Loading...'
    repoDetails.innerHTML='<p>Loading repository details...</p>'
    offcanvas.show()

    try{
        const res=await fetch(`https://api.github.com/repos/${btn.dataset.repo}`)
        if(!res.ok) throw Error()
        const d=await res.json()

        repoTitle.textContent=d.name
        repoDetails.innerHTML=`
        <p>${d.description||'No description available.'}</p>
        <ul class="list-group">
            <li class="list-group-item">⭐ Stars: ${d.stargazers_count}</li>
            <li class="list-group-item">🍴 Forks: ${d.forks_count}</li>
            <li class="list-group-item">🐞 Open Issues: ${d.open_issues_count}</li>
            <li class="list-group-item">🕒 Updated: ${new Date(d.updated_at).toLocaleDateString()}</li>
        </ul>
        <a href="${d.html_url}" target="_blank" class="btn btn-primary mt-3">View on GitHub</a>`
    }catch{
        repoDetails.innerHTML='<p class="text-danger">Failed to load repo details.</p>'
    }
})

function populateLanguages(){
    languageFilter.innerHTML='<option value="all">All Languages</option>'
    ;[...new Set(repos.map(r=>r.language).filter(Boolean))].forEach(l=>{
        const o=document.createElement('option')
        o.value=l
        o.textContent=l
        languageFilter.appendChild(o)
    })
}

function resetUI(){
    avatar.src='https://via.placeholder.com/120'
    statsEl.classList.add('d-none')
    repoList.innerHTML=''
    topRepos.innerHTML=''
}

function addHistory(u){
    if(!history.includes(u)){
        history.unshift(u)
        if(history.length>5) history.pop()
        localStorage.setItem('searchHistory',JSON.stringify(history))
        renderHistory()
        showToast('Added to history','info')
    }
}

function renderHistory(){
    historyList.innerHTML=''
    history.forEach(u=>{
        const li=document.createElement('li')
        li.className='list-group-item list-group-item-action'
        li.textContent=u
        li.onclick=()=>{
            usernameInput.value=u
            form.dispatchEvent(new Event('submit'))
        }
        historyList.appendChild(li)
    })
}

function showRepoSkeleton(){
    repoList.innerHTML=''
    for(let i=0;i<5;i++){
        const li=document.createElement('li')
        li.className='list-group-item'
        li.innerHTML=`
        <div class="placeholder-glow">
            <span class="placeholder col-6"></span>
            <span class="placeholder col-4"></span>
        </div>`
        repoList.appendChild(li)
    }
}
