const NodeCache = require('node-cache');

// Create a cache instance (10 min TTL)
const cache = new NodeCache({ stdTTL: 600 });

// Debug line (optional)
console.log("CACHE INITIALIZED:", typeof cache, "methods:", Object.keys(cache));

module.exports = cache;
