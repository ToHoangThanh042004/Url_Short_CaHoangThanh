const urlService = require("../services/urlService");

function shortenUrl(req,res){

  const originalUrl = req.body.url;

  if(!originalUrl){
    return res.status(400).json({
      message: "URL is required"
    });
  }

  const code = urlService.createShortUrl(originalUrl);

  const shortUrl = `http://localhost:3000/${code}`;

  res.json({ shortUrl });
}

function redirectUrl(req,res){

  const code = req.params.code;

  const originalUrl = urlService.getOriginalUrl(code);

  if(!originalUrl){
    return res.status(404).send("URL not found");
  }

  res.redirect(originalUrl);
}

function getStats(req,res){

  const code = req.params.code;

  const data = urlService.getStats(code);

  if(!data){
    return res.status(404).send("URL not found");
  }

  res.json(data);
}

module.exports = {
  shortenUrl,
  redirectUrl,
  getStats
};