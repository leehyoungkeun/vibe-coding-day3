// API 설정
const API_KEY = '1538785170fa62e0cfdc6a3a53f8d1ae';
const BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';

// DOM 요소
const moviesGrid = document.getElementById('moviesGrid');
const loading = document.getElementById('loading');
const error = document.getElementById('error');

// 장르 맵 (장르 ID를 이름으로 변환)
let genreMap = {};

// 장르 목록 가져오기
async function fetchGenres() {
    try {
        const response = await fetch(`${BASE_URL}/genre/movie/list?api_key=${API_KEY}&language=ko-KR`);
        const data = await response.json();
        
        if (data.genres) {
            data.genres.forEach(genre => {
                genreMap[genre.id] = genre.name;
            });
        }
    } catch (err) {
        console.error('장르 정보를 가져오는데 실패했습니다:', err);
    }
}

// 현재 상영 중인 영화 가져오기
async function fetchNowPlayingMovies() {
    try {
        loading.style.display = 'block';
        error.style.display = 'none';
        moviesGrid.innerHTML = '';

        const response = await fetch(`${BASE_URL}/movie/now_playing?api_key=${API_KEY}&language=ko-KR&page=1`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        
        if (data.results && data.results.length > 0) {
            displayMovies(data.results);
        } else {
            showError('현재 상영 중인 영화가 없습니다.');
        }
    } catch (err) {
        console.error('영화 정보를 가져오는데 실패했습니다:', err);
        showError('영화 정보를 불러오는데 실패했습니다. 잠시 후 다시 시도해주세요.');
    } finally {
        loading.style.display = 'none';
    }
}

// 영화 카드 표시
function displayMovies(movies) {
    moviesGrid.innerHTML = '';

    movies.forEach(movie => {
        const movieCard = createMovieCard(movie);
        moviesGrid.appendChild(movieCard);
    });
}

// 영화 카드 생성
function createMovieCard(movie) {
    const card = document.createElement('div');
    card.className = 'movie-card';

    // 포스터 이미지
    const poster = document.createElement('img');
    poster.className = 'movie-poster';
    if (movie.poster_path) {
        poster.src = `${IMAGE_BASE_URL}${movie.poster_path}`;
        poster.alt = movie.title;
    } else {
        poster.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="280" height="400"%3E%3Crect width="280" height="400" fill="%232F2F2F"/%3E%3Ctext x="50%25" y="50%25" text-anchor="middle" dy=".3em" fill="%23808080" font-family="Arial" font-size="14"%3E이미지 없음%3C/text%3E%3C/svg%3E';
        poster.alt = '포스터 없음';
    }
    poster.onerror = function() {
        this.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="280" height="400"%3E%3Crect width="280" height="400" fill="%232F2F2F"/%3E%3Ctext x="50%25" y="50%25" text-anchor="middle" dy=".3em" fill="%23808080" font-family="Arial" font-size="14"%3E이미지 없음%3C/text%3E%3C/svg%3E';
    };

    // 영화 정보
    const info = document.createElement('div');
    info.className = 'movie-info';

    // 제목
    const title = document.createElement('h3');
    title.className = 'movie-title';
    title.textContent = movie.title || '제목 없음';

    // 장르
    const genres = document.createElement('div');
    genres.className = 'movie-genres';
    
    if (movie.genre_ids && movie.genre_ids.length > 0) {
        movie.genre_ids.slice(0, 3).forEach(genreId => {
            const genreName = genreMap[genreId];
            if (genreName) {
                const genreTag = document.createElement('span');
                genreTag.className = 'genre-tag';
                genreTag.textContent = genreName;
                genres.appendChild(genreTag);
            }
        });
    } else {
        const noGenre = document.createElement('span');
        noGenre.className = 'genre-tag';
        noGenre.textContent = '장르 정보 없음';
        genres.appendChild(noGenre);
    }

    info.appendChild(title);
    info.appendChild(genres);
    card.appendChild(poster);
    card.appendChild(info);

    return card;
}

// 에러 메시지 표시
function showError(message) {
    loading.style.display = 'none';
    error.style.display = 'block';
    error.querySelector('p').textContent = message;
}

// 페이지 로드 시 실행
async function init() {
    // 먼저 장르 정보를 가져옵니다
    await fetchGenres();
    // 그 다음 영화 정보를 가져옵니다
    await fetchNowPlayingMovies();
}

// 초기화
init();

