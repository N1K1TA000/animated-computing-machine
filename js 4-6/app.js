"use strict";

const API_URL = "https://api.tvmaze.com/shows";
const moviesContainer = document.getElementById("moviesContainer");
const errorContainer = document.getElementById("errorContainer");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");

let showsData = [];

async function fetchShows() {
    try {
        const response = await fetch(API_URL);
        
        if (!response.ok) {
            throw new Error(`HTTP помилка: ${response.status}`);
        }
        
        showsData = await response.json();
        renderShows(showsData);
    } catch (error) {
        showError(`Не вдалося завантажити дані. Деталі: ${error.message}`);
    }
}

function renderShows(shows) {
    moviesContainer.innerHTML = "";
    
    if (shows.length === 0) {
        moviesContainer.innerHTML = "<p style='text-align:center; width:100%;'>За вашим запитом нічого не знайдено.</p>";
        return;
    }

    const htmlTemplate = shows.map(({ name, image, rating, genres, premiered }) => {
        const imageUrl = image ? image.medium : 'https://via.placeholder.com/210x295?text=No+Image';
        const showRating = rating?.average ?? 'Немає оцінки';
        const showGenres = genres?.length > 0 ? genres.join(', ') : 'Невідомо';
        const showPremiered = premiered ?? 'Невідомо';

        return `
            <div class="card">
                <img src="${imageUrl}" alt="${name}">
                <h3>${name}</h3>
                <p><strong>Рейтинг:</strong> ${showRating}</p>
                <p><strong>Жанри:</strong> ${showGenres}</p>
                <p><strong>Прем'єра:</strong> ${showPremiered}</p>
            </div>
        `;
    }).join('');

    moviesContainer.innerHTML = htmlTemplate;
}

function showError(message) {
    errorContainer.textContent = message;
    errorContainer.classList.remove("hidden");
}

function handleFilterAndSort() {
    const searchTerm = searchInput.value.trim().toLowerCase();
    const sortValue = sortSelect.value;

    let processedShows = showsData.filter(({ name }) => 
        name.toLowerCase().includes(searchTerm)
    );

    if (sortValue === "nameAsc") {
        processedShows.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortValue === "nameDesc") {
        processedShows.sort((a, b) => b.name.localeCompare(a.name));
    } else if (sortValue === "ratingDesc") {
        processedShows.sort((a, b) => (b.rating?.average || 0) - (a.rating?.average || 0));
    } else if (sortValue === "ratingAsc") {
        processedShows.sort((a, b) => (a.rating?.average || 0) - (b.rating?.average || 0));
    }

    renderShows(processedShows);
}

searchInput.addEventListener("input", handleFilterAndSort);
sortSelect.addEventListener("change", handleFilterAndSort);

fetchShows();