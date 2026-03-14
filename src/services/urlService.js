let urls = {};

function generateCode() {
  return Math.random().toString(36).substring(2,7);
}

function createShortUrl(originalUrl) {

  const code = generateCode();

  urls[code] = {
    url: originalUrl,
    clicks: 0
  };

  return code;
}

function getOriginalUrl(code) {
  const data = urls[code];

  if (!data) return null;

  data.clicks++;

  return data.url;
}

function getStats(code){
  return urls[code];
}

module.exports = {
  createShortUrl,
  getOriginalUrl,
  getStats
};