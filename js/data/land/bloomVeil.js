// HILLS THAT GET OUT OF THE WAY in the Dandledown (switch `softHills`, js/land/bloom/veil.js): how thin, how wide, how quick.
export const VEIL = {
  mist: .22,       // how much of the hill stays to be seen: 0 = gone, 1 = solid
  radius: 9.5,     // meters around the hero that are cleared, soft from about half way out
  around: 4.6,     // it also opens when the ground this close to him is hidden, not only he himself
  floor: { reach: 34, light: .46, deep: '#0c3326' },      // with the camera inside a hill the lower part of the picture looked into the empty sky under the land. There the meadow goes on, darker the deeper it lies in the hill
  lens: [3.5, 8],  // a stalk this close to the camera (meters: gone, whole) thins out, as the white heads always did
  opens: 9, closes: 5,      // how quickly (bigger = quicker)
};
