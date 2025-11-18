// JavaScript

const map = L.map('map').setView([33.66719252628797, 130.44390437674102], 15);

// タイルレイヤーを作成し、地図にセットする

// Open Street Map
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
}).addTo(map);

// 国土地理院
// L.tileLayer('https://cyberjapandata.gsi.go.jp/xyz/pale/{z}/{x}/{y}.png', {
//   maxZoom: 18,
//   attribution: '<a href="https://maps.gsi.go.jp/development/ichiran.html" target="_blank">国土地理院</a>',
// }).addTo(map);

//アイコン
// const whiteIcon = L.icon({
//   iconUrl: 'ico.png',
//   shadowUrl: 'ico_shadow.png',
// 
// iconSize:     [40, 40], // size of the icon
// shadowSize:   [40, 40], // size of the shadow
// iconAnchor:   [20, 40], // point of the icon which will correspond to marker's location
// shadowAnchor: [20, 40],  // the same for the shadow
// popupAnchor:  [0, 42] // point from which the popup should open relative to the iconAnchor
// });

//複数アイコンをまとめて定義
const circleIcon = L.Icon.extend({
  options: {
    shadowUrl: 'images/ico_shadow.png',
    iconSize: [40, 40],
    shadowSize: [40, 40],
    iconAnchor: [20, 40],
    shadowAnchor: [20, 40],
    popupAnchor: [0, -42]
  }
});

const whiteIcon = new circleIcon({ iconUrl: 'images/ico.png' }),
  pinkIcon = new circleIcon({ iconUrl: 'images/ico_pink.png' });

L.marker([33.79770278, 130.69942197], { icon: whiteIcon }).addTo(map)
  .bindPopup('こんにちは.<br><img src="images/img01.png" alt="img">');
// .openPopup();
// openPopupの追加で最初から吹き出し表示

L.marker([33.65958150849491, 130.4440143454105], { icon: pinkIcon }).addTo(map)
  .bindPopup('こんにちは<br> おざっす');

L.marker([33.67020170623659, 130.4345714724636], { icon: pinkIcon }).addTo(map)
  .bindPopup('ほりれいじ');

// --- Tour moving marker ---
const tourCoords = [
  [33.79770278, 130.69942197], // 鞍手駅
  [33.65958150849491, 130.4440143454105],
  [33.67020170623659, 130.4345714724636]
];

const pulseIcon = L.divIcon({ className: 'pulse-marker' });
let tourMarker = L.marker(tourCoords[0], { icon: pulseIcon }).addTo(map).bindPopup('Touring pin');

let tourIndex = 0;
let tourTimer = null;
let isTouring = false;

function moveMarker(from, to, duration = 1500) {
  const steps = 60;
  let current = 0;
  const latDiff = (to[0] - from[0]) / steps;
  const lngDiff = (to[1] - from[1]) / steps;

  return new Promise((resolve) => {
    const iv = setInterval(() => {
      current++;
      const nextLat = from[0] + latDiff * current;
      const nextLng = from[1] + lngDiff * current;
      tourMarker.setLatLng([nextLat, nextLng]);
      if (current >= steps) {
        clearInterval(iv);
        resolve();
      }
    }, duration / steps);
  });
}

async function tourStep() {
  const nextIndex = (tourIndex + 1) % tourCoords.length;
  await moveMarker(tourCoords[tourIndex], tourCoords[nextIndex]);
  tourIndex = nextIndex;
  if (isTouring) {
    tourTimer = setTimeout(tourStep, 300);
  }
}

const tourBtn = document.getElementById('tourBtn');
tourBtn.addEventListener('click', () => {
  if (!isTouring) {
    isTouring = true;
    tourBtn.textContent = 'Stop Tour';
    // center map to marker on start
    map.setView(tourCoords[tourIndex], 13);
    tourStep();
  } else {
    isTouring = false;
    tourBtn.textContent = 'Start Tour';
    if (tourTimer) clearTimeout(tourTimer);
  }
});