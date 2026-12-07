export const CAMPUS_BOUNDS = Object.freeze({
  minLongitude: 4.49,
  minLatitude: 7.47,
  maxLongitude: 4.57,
  maxLatitude: 7.55,
});

export const isInsideCampus = (longitude, latitude) =>
  Number.isFinite(longitude) &&
  Number.isFinite(latitude) &&
  longitude >= CAMPUS_BOUNDS.minLongitude &&
  longitude <= CAMPUS_BOUNDS.maxLongitude &&
  latitude >= CAMPUS_BOUNDS.minLatitude &&
  latitude <= CAMPUS_BOUNDS.maxLatitude;
