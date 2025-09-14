// Конфигурация API
const API_CONFIG = {
    apiKey: '53edc7f161efabc2c968d5734a73df95', 
    baseUrl: 'https://api.openweathermap.org/data/2.5'
};

// Глобальные переменные
let searchHistory = [];

// Инициализация приложения
document.addEventListener('DOMContentLoaded', function() {
    initApp();
});

function initApp() {
    // Загрузка истории поиска из localStorage
    searchHistory = JSON.parse(localStorage.getItem('weatherSearchHistory')) || [];
    
    // Обновление истории поиска в интерфейсе
    updateSearchHistory();
    
    // Обработчики событий
    const searchBtn = document.getElementById('search-btn');
    const cityInput = document.getElementById('city-input');
    
    searchBtn.addEventListener('click', handleSearch);
    cityInput.addEventListener('keyup', (event) => {
        if (event.key === 'Enter') {
            handleSearch();
        }
    });
    
    // Загрузить погоду для Москвы по умолчанию
    getWeatherData('Moscow');
}

function handleSearch() {
    const cityInput = document.getElementById('city-input');
    const city = cityInput.value.trim();
    const searchBtn = document.getElementById('search-btn');
    
    if (city) {
        getWeatherData(city);
        
        // Анимация кнопки
        searchBtn.style.transform = 'scale(0.95)';
        setTimeout(() => {
            searchBtn.style.transform = 'scale(1)';
        }, 100);
    }
}

// Обновить историю поиска в интерфейсе
function updateSearchHistory() {
    const historyList = document.getElementById('history-list');
    historyList.innerHTML = '';
    
    // Анимация появления элементов истории с задержкой
    searchHistory.forEach((city, index) => {
        setTimeout(() => {
            const historyItem = document.createElement('div');
            historyItem.classList.add('history-item');
            historyItem.textContent = city;
            historyItem.style.animationDelay = `${index * 0.1}s`;
            historyItem.addEventListener('click', () => {
                document.getElementById('city-input').value = city;
                getWeatherData(city);
            });
            historyList.appendChild(historyItem);
        }, index * 100);
    });
}

// Форматирование даты
function formatDate(timestamp) {
    const date = new Date(timestamp);
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('ru-RU', options);
}

// Получение иконки погоды
function getWeatherIcon(iconCode) {
    const iconMap = {
        '01d': 'fas fa-sun',
        '01n': 'fas fa-moon',
        '02d': 'fas fa-cloud-sun',
        '02n': 'fas fa-cloud-moon',
        '03d': 'fas fa-cloud',
        '03n': 'fas fa-cloud',
        '04d': 'fas fa-cloud',
        '04n': 'fas fa-cloud',
        '09d': 'fas fa-cloud-showers-heavy',
        '09n': 'fas fa-cloud-showers-heavy',
        '10d': 'fas fa-cloud-sun-rain',
        '10n': 'fas fa-cloud-moon-rain',
        '11d': 'fas fa-bolt',
        '11n': 'fas fa-bolt',
        '13d': 'fas fa-snowflake',
        '13n': 'fas fa-snowflake',
        '50d': 'fas fa-smog',
        '50n': 'fas fa-smog'
    };
    return iconMap[iconCode] || 'fas fa-cloud';
}

// Получение данных о погоде
async function getWeatherData(city) {
    const loading = document.getElementById('loading');
    const weatherContainer = document.getElementById('weather-container');
    const errorMessage = document.getElementById('error-message');
    
    // Показать индикатор загрузки
    loading.style.display = 'block';
    weatherContainer.style.opacity = '0.5';
    errorMessage.style.display = 'none';
    
    try {
        // Кодируем название города для URL
        const encodedCity = encodeURIComponent(city);
        
        // Получить текущую погоду
        const currentWeatherResponse = await fetch(
            `${API_CONFIG.baseUrl}/weather?q=${encodedCity}&units=metric&appid=${API_CONFIG.apiKey}&lang=ru`
        );
        
        if (!currentWeatherResponse.ok) {
            const errorData = await currentWeatherResponse.json();
            throw new Error(errorData.message || 'Город не найден');
        }
        
        const currentWeatherData = await currentWeatherResponse.json();
        
        // Получить прогноз погоды
        const forecastResponse = await fetch(
            `${API_CONFIG.baseUrl}/forecast?q=${encodedCity}&units=metric&appid=${API_CONFIG.apiKey}&lang=ru`
        );
        
        if (!forecastResponse.ok) {
            throw new Error('Ошибка получения прогноза');
        }
        
        const forecastData = await forecastResponse.json();
        
        // Отобразить данные о погоде
        displayWeatherData(currentWeatherData, forecastData);
        
        // Добавить город в историю поиска, если его еще нет
        const cityNameForHistory = currentWeatherData.name;
        if (!searchHistory.includes(cityNameForHistory)) {
            searchHistory.unshift(cityNameForHistory);
            // Ограничить историю до 5 последних запросов
            if (searchHistory.length > 5) {
                searchHistory.pop();
            }
            // Сохранить историю в localStorage
            localStorage.setItem('weatherSearchHistory', JSON.stringify(searchHistory));
            updateSearchHistory();
        }
        
    } catch (error) {
        errorMessage.style.display = 'block';
        errorMessage.textContent = 'Ошибка: ' + error.message;
        errorMessage.style.animation = 'shake 0.5s ease-in-out';
        console.error('Ошибка:', error);
        
        // Повтор анимации через некоторое время
        setTimeout(() => {
            errorMessage.style.animation = 'none';
            setTimeout(() => {
                errorMessage.style.animation = 'shake 0.5s ease-in-out';
            }, 10);
        }, 500);
    } finally {
        loading.style.display = 'none';
        weatherContainer.style.opacity = '1';
    }
}

// Отображение данных о погоде
function displayWeatherData(currentData, forecastData) {
    const currentWeather = document.getElementById('current-weather');
    const cityName = document.getElementById('city-name');
    const dateElement = document.getElementById('date');
    const weatherIcon = document.getElementById('weather-icon');
    const temp = document.getElementById('temp');
    const description = document.getElementById('description');
    const wind = document.getElementById('wind');
    const humidity = document.getElementById('humidity');
    const pressure = document.getElementById('pressure');
    const visibility = document.getElementById('visibility');
    const forecastCards = document.getElementById('forecast-cards');
    const body = document.body;
    
    // Добавляем анимацию изменения погоды
    currentWeather.classList.add('weather-change');
    
    // Текущая погода (актуальные данные)
    cityName.textContent = currentData.name + ', ' + currentData.sys.country;
    dateElement.textContent = formatDate(currentData.dt * 1000);
    temp.textContent = Math.round(currentData.main.temp) + '°C';
    description.textContent = currentData.weather[0].description;
    wind.textContent = Math.round(currentData.wind.speed * 3.6) + ' км/ч';
    humidity.textContent = currentData.main.humidity + '%';
    pressure.textContent = currentData.main.pressure + ' hPa';
    visibility.textContent = (currentData.visibility / 1000) + ' км';
    
    // Иконка погоды
    const iconClass = getWeatherIcon(currentData.weather[0].icon);
    weatherIcon.className = '';
    weatherIcon.classList.add(...iconClass.split(' '));
    
    // Прогноз погоды
    forecastCards.innerHTML = '';
    
    // Фильтруем прогноз для 5 дней
    const dailyForecast = [];
    const processedDates = new Set();
    
    forecastData.list.forEach(item => {
        const date = new Date(item.dt * 1000).toLocaleDateString();
        if (!processedDates.has(date) && dailyForecast.length < 5) {
            processedDates.add(date);
            dailyForecast.push(item);
        }
    });
    
    // Анимация появления карточек прогноза с задержкой
    dailyForecast.forEach((day, index) => {
        setTimeout(() => {
            const forecastCard = document.createElement('div');
            forecastCard.classList.add('forecast-card');
            forecastCard.style.animationDelay = `${index * 0.2}s`;
            
            const forecastDate = document.createElement('div');
            forecastDate.classList.add('forecast-date');
            forecastDate.textContent = new Date(day.dt * 1000).toLocaleDateString('ru-RU', { 
                weekday: 'short', 
                day: 'numeric', 
                month: 'short' 
            });
            
            const forecastIcon = document.createElement('div');
            forecastIcon.classList.add('forecast-icon');
            const iconClass = getWeatherIcon(day.weather[0].icon);
            forecastIcon.innerHTML = `<i class="${iconClass}"></i>`;
            
            const forecastTemp = document.createElement('div');
            forecastTemp.classList.add('forecast-temp');
            forecastTemp.textContent = Math.round(day.main.temp) + '°C';
            
            const forecastDesc = document.createElement('div');
            forecastDesc.textContent = day.weather[0].description;
            
            forecastCard.appendChild(forecastDate);
            forecastCard.appendChild(forecastIcon);
            forecastCard.appendChild(forecastTemp);
            forecastCard.appendChild(forecastDesc);
            
            forecastCards.appendChild(forecastCard);
        }, index * 200);
    });
    
    // Убираем класс анимации после её завершения
    setTimeout(() => {
        currentWeather.classList.remove('weather-change');
    }, 800);
    
    // Меняем фон в зависимости от погоды
    changeBackground(currentData.weather[0].main);
}

// Изменение фона в зависимости от погоды
function changeBackground(weatherType) {
    const body = document.body;
    const weatherBackgrounds = {
        'Clear': 'linear-gradient(135deg, #64b5f6 0%, #bbdefb 100%)',
        'Clouds': 'linear-gradient(135deg, #78909c 0%, #b0bec5 100%)',
        'Rain': 'linear-gradient(135deg, #546e7a 0%, #90a4ae 100%)',
        'Drizzle': 'linear-gradient(135deg, #80deea 0%, #e0f7fa 100%)',
        'Thunderstorm': 'linear-gradient(135deg, #283593 0%, #5c6bc0 100%)',
        'Snow': 'linear-gradient(135deg, #e3f2fd 0%, #f5f5f5 100%)',
        'Mist': 'linear-gradient(135deg, #bdbdbd 0%, #eeeeee 100%)',
        'Smoke': 'linear-gradient(135deg, #9e9e9e 0%, #e0e0e0 100%)',
        'Haze': 'linear-gradient(135deg, #e0e0e0 0%, #f5f5f5 100%)',
        'Dust': 'linear-gradient(135deg, #bcaaa4 0%, #efebe9 100%)',
        'Fog': 'linear-gradient(135deg, #9e9e9e 0%, #e0e0e0 100%)',
        'Sand': 'linear-gradient(135deg, #ffd54f 0%, #fff9c4 100%)',
        'Ash': 'linear-gradient(135deg, #9e9e9e 0%, #e0e0e0 100%)',
        'Squall': 'linear-gradient(135deg, #283593 0%, #5c6bc0 100%)',
        'Tornado': 'linear-gradient(135deg, #212121 0%, #757575 100%)'
    };
    
    body.style.background = weatherBackgrounds[weatherType] || 'linear-gradient(135deg, #6a93cb 0%, #a4bfef 100%)';
}