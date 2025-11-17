// metro.config.js

// **¡CORRECCIÓN DEFINITIVA DE LA IMPORTACIÓN!**
// Usamos la ruta base sin la extensión ni el /index.js
const { getDefaultConfig } = require('expo/metro-config'); 

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// --- MANTENER CONFIGURACIÓN PARA RESOLVER DEPENDENCIAS DE NODE.JS ---
// ESTO ES CRUCIAL PARA QUE EL CÓDIGO FUNCIONE
config.resolver.extraNodeModules = {
  stream: require.resolve('stream-browserify'), 
  uuid: require.resolve('uuid'),
  // Usamos path-browserify para todos los módulos de Node.js faltantes
  tty: require.resolve('path-browserify'), 
  fs: require.resolve('path-browserify'),
  path: require.resolve('path-browserify'), 
};

config.resolver.sourceExts.push('mjs');

module.exports = config;