
const mapElement = document.getElementById('map');
const hasCoordinates =
  Array.isArray(mapCoordinates) &&
  mapCoordinates.length === 2 &&
  Number.isFinite(mapCoordinates[0]) &&
  Number.isFinite(mapCoordinates[1]) &&
  Math.abs(mapCoordinates[0]) <= 180 &&
  Math.abs(mapCoordinates[1]) <= 90;

if (!hasCoordinates) {
  mapElement.textContent = 'Map location is unavailable for this listing.';
} else if (!mapToken || typeof mapboxgl === 'undefined') {
  mapElement.textContent = 'The map could not be loaded. Please try again later.';
} else {
  mapboxgl.accessToken = mapToken;
  const map = new mapboxgl.Map({
    container: mapElement,
    style: 'mapbox://styles/mapbox/streets-v12',
    center: mapCoordinates,
    zoom: 9,
  });

  new mapboxgl.Marker({ color: 'red' })
    .setLngLat(mapCoordinates)
    .setPopup(new mapboxgl.Popup({ offset: 25 })
      .setText(`${listingTitle} — Exact address details will be shared once your booking is confirmed`))
    .addTo(map);
}

  