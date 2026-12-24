const grid=document.querySelector('#games-grid');
const cards=[...document.querySelectorAll('[data-game]')];
const $=id=>document.getElementById(id);
const key='redarcade:favorites:v2';
let favorites=new Set();
try{const saved=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(saved)) favorites=new Set(saved.filter(v=>typeof v==='string'));}catch{}
const normalize=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function updateFavorites(){
  document.querySelectorAll('[data-favorite]').forEach(btn=>{
    const active=favorites.has(btn.dataset.favorite),title=btn.closest('[data-game]')?.dataset.title||'juego';
    btn.setAttribute('aria-pressed',String(active));btn.setAttribute('aria-label',(active?'Quitar ':'Añadir ')+title+(active?' de favoritos':' a favoritos'));btn.textContent=active?'♥':'♡';
  });
}
function render(){
  const q=normalize($('search')?.value).trim().split(/\s+/).filter(Boolean);
  const category=$('category')?.value||'',provider=$('provider')?.value||'',platform=$('platform')?.value||'',fav=$('favorites-only')?.checked;
  const sort=$('sort')?.value||'featured';
  const sorted=[...cards].sort((a,b)=>{
    const x=a.dataset,y=b.dataset,alpha=x.title.localeCompare(y.title,'es');
    return sort==='az'?alpha:sort==='new'?y.date.localeCompare(x.date)||alpha:Number(y.featured)-Number(x.featured)||alpha;
  });
  let count=0;
  for(const card of sorted){const d=card.dataset;const match=q.every(t=>normalize(d.search).includes(t))&&(!category||d.category===category)&&(!provider||JSON.parse(d.providers||'[]').includes(provider))&&(!platform||d.platform===platform)&&(!fav||favorites.has(d.slug));card.hidden=!match;if(match)count++;grid?.append(card);}
  if($('results')) $('results').textContent=count+' '+(count===1?'juego':'juegos');
  if($('empty')) $('empty').hidden=count!==0;
  document.querySelectorAll('[data-category-chip]').forEach(b=>{const active=b.dataset.categoryChip===category;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});
}
document.querySelectorAll('[data-favorite]').forEach(btn=>btn.addEventListener('click',()=>{const id=btn.dataset.favorite;if(favorites.has(id))favorites.delete(id);else favorites.add(id);try{localStorage.setItem(key,JSON.stringify([...favorites]));}catch{}updateFavorites();render();}));
const params=new URLSearchParams(location.search);
for(const id of ['category','provider','platform','sort']){const el=$(id),v=params.get(id);if(el&&v&&[...el.options].some(o=>o.value===v))el.value=v;}
if($('search'))$('search').value=params.get('q')||'';
if($('favorites-only'))$('favorites-only').checked=params.get('favorites')==='1';
for(const id of ['search','category','provider','platform','sort','favorites-only'])$(id)?.addEventListener(id==='search'?'input':'change',render);
document.querySelectorAll('[data-category-chip]').forEach(btn=>btn.addEventListener('click',()=>{if($('category'))$('category').value=btn.dataset.categoryChip;render();}));
$('reset')?.addEventListener('click',()=>{for(const id of ['search','category','provider','platform'])if($(id))$(id).value='';if($('sort'))$('sort').value='featured';if($('favorites-only'))$('favorites-only').checked=false;render();});
updateFavorites();render();
