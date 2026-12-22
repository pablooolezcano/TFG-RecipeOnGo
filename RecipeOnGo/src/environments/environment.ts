// This file can be replaced during build by using the `fileReplacements` array.
// `ng build` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.
//
// NOTE: everything in this file is shipped to the browser / APK, so it is
// public. The Firebase web config is designed to be public: data is protected by
// Firestore security rules (firestore.rules) and the API key restrictions in the
// Google Cloud console. The Spoonacular key cannot be kept secret in a client
// app: rotate it if it leaks and restrict its usage in the Spoonacular dashboard.

export const environment = {
  production: false,

  firebaseConfig: {
    apiKey: 'AIzaSyBJBhRXEBneIs_Vt02WfoJN8F4w-4nc89Q',
    authDomain: 'tfg-recipeongo.firebaseapp.com',
    projectId: 'tfg-recipeongo',
    storageBucket: 'tfg-recipeongo.appspot.com',
    messagingSenderId: '622085164849',
    appId: '1:622085164849:web:a0d0357f446b3d215eaa10',
  },

  spoonacularApiKey: '15b9af73d0d44a19b7cc19073dfcf8a9',
};
