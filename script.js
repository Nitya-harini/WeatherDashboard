/* =====================================
   SKYCAST - WEATHER DASHBOARD
===================================== */

// 1. HTML ELEMENTS

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const message = document.getElementById("message");

const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const weatherIcon = document.getElementById("weatherIcon");
const description = document.getElementById("description");

const feelsLike = document.getElementById("feelsLike");
const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("windSpeed");

const uvIndex = document.getElementById("uvIndex");
const sunrise = document.getElementById("sunrise");
const sunset = document.getElementById("sunset");
const precipitation = document.getElementById("precipitation");

const hourlyForecast = document.getElementById("hourlyForecast");
const forecast = document.getElementById("forecast");


// 2. WEATHER INFORMATION

function getWeatherInfo(code) {

    const weatherTypes = {
        0: ["Clear Sky", "☀️"],
        1: ["Mainly Clear", "🌤️"],
        2: ["Partly Cloudy", "⛅"],
        3: ["Overcast", "☁️"],
        45: ["Fog", "🌫️"],
        48: ["Fog", "🌫️"],
        51: ["Drizzle", "🌦️"],
        53: ["Drizzle", "🌦️"],
        55: ["Heavy Drizzle", "🌧️"],
        61: ["Light Rain", "🌦️"],
        63: ["Moderate Rain", "🌧️"],
        65: ["Heavy Rain", "🌧️"],
        71: ["Light Snow", "🌨️"],
        73: ["Snow", "❄️"],
        75: ["Heavy Snow", "❄️"],
        80: ["Rain Showers", "🌧️"],
        81: ["Rain Showers", "🌧️"],
        82: ["Heavy Showers", "⛈️"],
        95: ["Thunderstorm", "⛈️"],
        96: ["Thunderstorm", "⛈️"],
        99: ["Thunderstorm", "⛈️"]
    };

    return weatherTypes[code] || ["Unknown", "🌡️"];
}


// 3. DATE AND TIME

function updateClock() {

    const now = new Date();

    document.getElementById("currentDate").textContent =
        now.toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long"
        });

    document.getElementById("currentTime").textContent =
        now.toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit"
        });
}

updateClock();
setInterval(updateClock, 60000);


// 4. SEARCH WEATHER

async function getWeather() {

    const city = cityInput.value.trim();

    if (!city) {
        message.textContent = "Please enter a city name.";
        cityInput.focus();
        return;
    }

    message.textContent = "Fetching live weather...";
    searchBtn.disabled = true;
    searchBtn.textContent = "Loading...";

    try {

        // CITY SEARCH

        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Unable to search for this city.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || !geoData.results.length) {
            throw new Error("City not found. Try another city.");
        }

        const location = geoData.results[0];

        // WEATHER API

        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&hourly=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max&forecast_days=5&timezone=auto`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Weather data unavailable.");
        }

        const data = await weatherResponse.json();

        // DISPLAY DATA

        displayCurrentWeather(location, data);
        displayHourlyForecast(data);
        displayForecast(data);

        message.textContent = "";

    } catch (error) {

        message.textContent = error.message;

    } finally {

        searchBtn.disabled = false;
        searchBtn.textContent = "Search Weather →";

    }
}


// 5. CURRENT WEATHER

function displayCurrentWeather(location, data) {

    const current = data.current;
    const daily = data.daily;

    const weather = getWeatherInfo(current.weather_code);

    cityName.textContent =
        `${location.name}, ${location.country}`;

    temperature.textContent =
        `${Math.round(current.temperature_2m)}°C`;

    weatherIcon.textContent = weather[1];

    description.textContent = weather[0];

    feelsLike.textContent =
        `${Math.round(current.apparent_temperature)}°C`;

    humidity.textContent =
        `${current.relative_humidity_2m}%`;

    windSpeed.textContent =
        `${current.wind_speed_10m} km/h`;

    uvIndex.textContent =
        `${daily.uv_index_max[0]}`;

    sunrise.textContent =
        new Date(daily.sunrise[0]).toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit"
        });

    sunset.textContent =
        new Date(daily.sunset[0]).toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit"
        });

    precipitation.textContent =
        `${current.precipitation} mm`;

    document.getElementById("weatherDate").textContent =
        new Date().toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long"
        });
}


// 6. HOURLY FORECAST

function displayHourlyForecast(data) {

    hourlyForecast.innerHTML = "";

    const times = data.hourly.time;
    const temps = data.hourly.temperature_2m;
    const codes = data.hourly.weather_code;

    const currentTime = data.current.time;

    let startIndex = times.findIndex(
        time => time >= currentTime
    );

    if (startIndex === -1) startIndex = 0;

    for (let i = startIndex; i < Math.min(startIndex + 24, times.length); i++) {

        const weather = getWeatherInfo(codes[i]);

        const hour = new Date(times[i]).toLocaleTimeString("en-IN", {
            hour: "2-digit",
            hour12: true
        });

        const card = document.createElement("div");
        card.className = "hour-card";

        const time = document.createElement("p");
        time.textContent = hour;

        const icon = document.createElement("div");
        icon.className = "hour-icon";
        icon.textContent = weather[1];

        const temp = document.createElement("strong");
        temp.textContent = `${Math.round(temps[i])}°C`;

        card.append(time, icon, temp);
        hourlyForecast.appendChild(card);
    }
}


// 7. FIVE DAY FORECAST

function displayForecast(data) {

    forecast.innerHTML = "";

    const daily = data.daily;

    for (let i = 0; i < daily.time.length; i++) {

        const weather = getWeatherInfo(daily.weather_code[i]);

        const date = new Date(daily.time[i] + "T12:00:00");

        const day = date.toLocaleDateString("en-US", {
            weekday: "short"
        });

        const card = document.createElement("div");
        card.className = "forecast-card";

        const dayName = document.createElement("h3");
        dayName.textContent = day;

        const icon = document.createElement("div");
        icon.className = "forecast-icon";
        icon.textContent = weather[1];

        const condition = document.createElement("p");
        condition.textContent = weather[0];

        const max = document.createElement("p");
        max.textContent =
            `High: ${Math.round(daily.temperature_2m_max[i])}°C`;

        const min = document.createElement("p");
        min.textContent =
            `Low: ${Math.round(daily.temperature_2m_min[i])}°C`;

        card.append(dayName, icon, condition, max, min);

        forecast.appendChild(card);
    }
}


// 8. BUTTON EVENT

searchBtn.addEventListener("click", getWeather);


// 9. ENTER KEY EVENT

cityInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        getWeather();
    }

});