  const API = 'https://www.themealdb.com/api/json/v1/1/';

  const searchInput   = document.getElementById('searchInput');
  const searchBtn     = document.getElementById('searchBtn');
  const spinner       = document.getElementById('spinner');
  const welcomeState  = document.getElementById('welcomeState');
  const emptyState    = document.getElementById('emptyState');
  const resultsSection= document.getElementById('resultsSection');
  const resultsTitle  = document.getElementById('resultsTitle');
  const resultsCount  = document.getElementById('resultsCount');
  const grid          = document.getElementById('grid');
  const modalOverlay  = document.getElementById('modalOverlay');
  const modalClose    = document.getElementById('modalClose');

  function showOnly(el) {
    [spinner, welcomeState, emptyState, resultsSection].forEach(e => {
      e.style.display = 'none';
    });
    spinner.style.display = '';
    if (el === spinner) { 
        spinner.style.display = 'flex'; return; 
    }
    spinner.style.display = 'none';
    el.style.display = (el === resultsSection) ? 'block' : 'flex';
    if (el === welcomeState || el === emptyState) el.style.display = 'block';
  }

  async function search(query) {
    if (!query.trim()) return;
    searchInput.value = query;
    showOnly(spinner);
    try {
      const res = await fetch(`${API}search.php?s=${encodeURIComponent(query)}`);
      const data = await res.json();
      const meals = data.meals;
      if (!meals) { showOnly(emptyState); return; }
      renderGrid(meals, query);
    } catch {
      showOnly(emptyState);
      emptyState.querySelector('h2').textContent = 'Something went wrong';
      emptyState.querySelector('p').textContent = 'Check your connection and try again';
    }
  }

  function renderGrid(meals, query) {
    grid.innerHTML = '';
    resultsTitle.textContent = `Results for "${query}"`;
    resultsCount.textContent = `${meals.length} recipe${meals.length !== 1 ? 's' : ''} found`;
    meals.forEach((meal, i) => {
      const card = document.createElement('div');
      card.className = 'card';
      card.style.animationDelay = `${i * 0.05}s`;
      card.innerHTML = `
        <div class="card-img-wrap">
          <img src="${meal.strMealThumb}/preview" alt="${meal.strMeal}" loading="lazy" />
          <span class="card-badge">${meal.strCategory || 'Recipe'}</span>
        </div>
        <div class="card-body">
          <h3 class="card-title">${meal.strMeal}</h3>
          <p class="card-area">${meal.strArea ? meal.strArea + ' cuisine' : ''}</p>
          <button class="view-btn">View Recipe</button>
        </div>`;
      card.querySelector('.view-btn').addEventListener('click', () => openModal(meal));
      grid.appendChild(card);
    });
    showOnly(resultsSection);
  }

  function openModal(meal) {
    document.getElementById('modalImg').src = meal.strMealThumb;
    document.getElementById('modalName').textContent = meal.strMeal;
    document.getElementById('modalCategory').textContent =
      [meal.strCategory, meal.strArea ? meal.strArea + ' Cuisine' : ''].filter(Boolean).join('  ·  ');

    // Ingredients
    const ul = document.getElementById('modalIngredients');
    ul.innerHTML = '';
    for (let i = 1; i <= 20; i++) {
      const ing = meal[`strIngredient${i}`];
      const meas = meal[`strMeasure${i}`];
      if (ing && ing.trim()) {
        const li = document.createElement('li');
        li.innerHTML = `<span class="measure">${meas ? meas.trim() : '—'}</span><span class="ingredient-name">${ing.trim()}</span>`;
        ul.appendChild(li);
      }
    }

    // Instructions
    document.getElementById('modalInstructions').textContent =
      meal.strInstructions ? meal.strInstructions.trim() : 'No instructions available.';

    // Tags
    const tagsEl = document.getElementById('modalTags');
    tagsEl.innerHTML = '';
    if (meal.strTags) {
      meal.strTags.split(',').forEach(t => {
        if (t.trim()) {
          const span = document.createElement('span');
          span.className = 'tag';
          span.textContent = t.trim();
          tagsEl.appendChild(span);
        }
      });
    }

    modalOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modalOverlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  // Events
  searchBtn.addEventListener('click', () => search(searchInput.value));
  searchInput.addEventListener('keydown', e => { if (e.key === 'Enter') search(searchInput.value); });
  modalClose.addEventListener('click', closeModal);
  modalOverlay.addEventListener('click', e => { if (e.target === modalOverlay) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

  document.querySelectorAll('.chip').forEach(chip => {
    chip.addEventListener('click', () => search(chip.dataset.q));
  });

  showOnly(welcomeState);

