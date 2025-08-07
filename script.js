
const API_KEY = 'da2f03cc6c90443697324608250708';
const BASE_URL = 'https://api.weatherapi.com/v1';

// DOM 요소들
const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const currentLocationBtn = document.getElementById('currentLocationBtn');
const weatherInfo = document.getElementById('weatherInfo');
const loading = document.getElementById('loading');
const error = document.getElementById('error');

// 날씨 정보 표시 요소들
const locationName = document.getElementById('locationName');
const localTime = document.getElementById('localTime');
const currentTemp = document.getElementById('currentTemp');
const weatherIcon = document.getElementById('weatherIcon');
const weatherCondition = document.getElementById('weatherCondition');
const feelsLike = document.getElementById('feelsLike');
const humidity = document.getElementById('humidity');
const windSpeed = document.getElementById('windSpeed');
const pressure = document.getElementById('pressure');
const uvIndex = document.getElementById('uvIndex');
const errorMessage = document.getElementById('errorMessage');

// 이벤트 리스너
searchBtn.addEventListener('click', handleSearch);
currentLocationBtn.addEventListener('click', getCurrentLocation);
cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        handleSearch();
    }
});

// 검색 처리 함수
function handleSearch() {
    const city = cityInput.value.trim();
    if (city) {
        getWeatherData(city);
    } else {
        showError('도시명을 입력해주세요.');
    }
}

// 현재 위치 날씨 가져오기
function getCurrentLocation() {
    if (navigator.geolocation) {
        showLoading();
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const lat = position.coords.latitude;
                const lon = position.coords.longitude;
                getWeatherData(`${lat},${lon}`);
            },
            (error) => {
                hideLoading();
                showError('위치 정보를 가져올 수 없습니다. 도시명을 직접 입력해주세요.');
            }
        );
    } else {
        showError('이 브라우저는 위치 서비스를 지원하지 않습니다.');
    }
}

// 날씨 데이터 API 호출
async function getWeatherData(query) {
    showLoading();
    hideError();
    
    try {
        const response = await fetch(
            `${BASE_URL}/current.json?key=${API_KEY}&q=${query}&aqi=no&lang=ko`
        );
        
        if (!response.ok) {
            throw new Error('날씨 정보를 찾을 수 없습니다.');
        }
        
        const data = await response.json();
        displayWeatherData(data);
        
    } catch (err) {
        console.error('날씨 데이터 가져오기 오류:', err);
        showError(err.message || '날씨 정보를 가져오는 중 오류가 발생했습니다.');
    } finally {
        hideLoading();
    }
}

// 날씨 데이터 표시
function displayWeatherData(data) {
    const { location, current } = data;
    
    // 위치 정보
    locationName.textContent = `${location.name}, ${location.country}`;
    localTime.textContent = `현지 시간: ${formatLocalTime(location.localtime)}`;
    
    // 현재 날씨
    currentTemp.textContent = Math.round(current.temp_c);
    weatherIcon.src = `https:${current.condition.icon}`;
    weatherIcon.alt = current.condition.text;
    weatherCondition.textContent = current.condition.text;
    feelsLike.textContent = `체감온도: ${Math.round(current.feelslike_c)}°C`;
    
    // 상세 정보
    humidity.textContent = `${current.humidity}%`;
    windSpeed.textContent = `${current.wind_kph} km/h`;
    pressure.textContent = `${current.pressure_mb} mb`;
    uvIndex.textContent = current.uv;
    
    // 날씨 정보 표시
    weatherInfo.style.display = 'block';
}

// 시간 형식 변환
function formatLocalTime(localtime) {
    const date = new Date(localtime);
    return date.toLocaleString('ko-KR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// 로딩 표시
function showLoading() {
    loading.style.display = 'block';
    weatherInfo.style.display = 'none';
    hideError();
}

// 로딩 숨기기
function hideLoading() {
    loading.style.display = 'none';
}

// 오류 표시
function showError(message) {
    errorMessage.textContent = message;
    error.style.display = 'block';
    weatherInfo.style.display = 'none';
}

// 오류 숨기기
function hideError() {
    error.style.display = 'none';
}

// 페이지 로드 시 서울 날씨를 기본으로 표시
document.addEventListener('DOMContentLoaded', () => {
    getWeatherData('Seoul');
});
