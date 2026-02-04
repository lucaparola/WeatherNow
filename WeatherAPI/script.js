const API_KEY = "76ada5fb9523447ba57231121260302";
const API_BASE_URL = "https://api.weatherapi.com/v1/current.json";

const citySelect = document.getElementById("citySelect");
const getWeatherBtn = document.getElementById("getWeatherBtn");
const unitToggle = document.getElementById("unitToggle");
const resultDiv = document.getElementById("result");
const recentSearchesList = document.getElementById("recentSearches");

const tempDiv = resultDiv.querySelector(".temp");
const conditionDiv = resultDiv.querySelector(".condition");
const iconImg = resultDiv.querySelector(".weather-icon");

let recentSearches = [];
let lastTemp = 0;

// Fetch weather on button click
getWeatherBtn.addEventListener("click", () => {
  const city = citySelect.value;
  const unit = unitToggle.value;
  if (!city) return alert("Please select a city.");
  fetchWeather(city, unit);
});

// Weather card animation
function animateWeatherCard() {
  resultDiv.classList.remove("show");
  setTimeout(() => resultDiv.classList.add("show"), 50);
}

// Fetch from Weather API
function fetchWeather(city, unit) {
  tempDiv.textContent = "--";
  conditionDiv.textContent = "Loading...";
  iconImg.src = "";
  animateWeatherCard();

  const url = `${API_BASE_URL}?key=${API_KEY}&q=${encodeURIComponent(city)}`;

  fetch(url)
    .then(res => res.json())
    .then(data => {
      if (data.error) {
        tempDiv.textContent = "--";
        conditionDiv.textContent = data.error.message;
        iconImg.src = "";
      } else {
        displayWeather(data, unit);
        updateHistory(city);
        updateBackgroundByCode(data.current.condition.code); // Reliable background
      }
    })
    .catch(err => {
      console.error(err);
      tempDiv.textContent = "--";
      conditionDiv.textContent = "Error fetching weather";
      iconImg.src = "";
    });
}

// Display weather info
function displayWeather(data, unit) {
  const { current } = data;
  const tempValue = unit === "C" ? current.temp_c : current.temp_f;
  const tempUnit = unit === "C" ? "°C" : "°F";

  animateTemp(lastTemp, tempValue, tempUnit);
  lastTemp = tempValue;

  conditionDiv.textContent = current.condition.text;

  let iconUrl = current.condition.icon;
  if (iconUrl.startsWith("//")) iconUrl = "https:" + iconUrl;
  iconImg.src = iconUrl;
  iconImg.alt = current.condition.text;

  iconImg.style.transform = "scale(1.1)";
  setTimeout(() => iconImg.style.transform = "scale(1)", 500);
}

// Temperature counting animation
function animateTemp(from, to, unit) {
  const duration = 1000; // 1 second
  const frameRate = 30; // 30 frames
  const increment = (to - from) / frameRate;
  let current = from;
  let frame = 0;

  const counter = setInterval(() => {
    current += increment;
    frame++;
    tempDiv.textContent = `${Math.round(current)}${unit}`;
    if (frame >= frameRate) {
      tempDiv.textContent = `${to}${unit}`;
      clearInterval(counter);
    }
  }, duration / frameRate);
}

// Recent searches clickable
function updateHistory(city) {
  if (!recentSearches.includes(city)) {
    recentSearches.unshift(city);
    if (recentSearches.length > 5) recentSearches.pop();
  }
  recentSearchesList.innerHTML = recentSearches.map(c =>
    `<li onclick="fetchWeather('${c}', '${unitToggle.value}')">${c.split(',')[0]}</li>`
  ).join("");
}

// Background mapping using condition.code (reliable)
function updateBackgroundByCode(code) {
  let bgImage = "SunsetSky.jpg"; // default

  // Clear / Sunny
  if ([1000].includes(code)) {
    bgImage = "SunnySky.jpg";
  }
  // Partly cloudy / cloudy / overcast
  else if ([1003, 1006, 1009].includes(code)) {
    bgImage = "CloudySky.jpg";
  }
  // Rain / showers
  else if ([1063, 1150, 1153, 1180, 1183, 1186, 1189, 1192, 1195, 1240, 1243, 1246].includes(code)) {
    bgImage = "RainSky.jpg";
  }
  // Snow / sleet
  else if ([1066, 1114, 1210, 1213, 1216, 1219, 1222, 1225, 1237].includes(code)) {
    bgImage = "SnowSky.jpg";
  }

  document.body.style.backgroundImage = `url('${bgImage}')`;
  document.body.style.backgroundSize = "cover";
  document.body.style.backgroundPosition = "center";
  document.body.style.transition = "background 1s ease";
}