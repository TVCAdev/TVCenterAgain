import fs from 'fs';
import https from 'https';
import { parse } from 'url';
import next from 'next';

const port = parseInt(process.env.WEBIF_NEXTJS_PORT || '3002', 10);
const dev = process.env.NODE_ENV !== 'production';
const app = next({ dev });
const handle = app.getRequestHandler();

const httpsOptions = {
  key: fs.readFileSync('certs/key.pem'), // Cloudflareの秘密鍵ファイルのパス
  cert: fs.readFileSync('certs/certificate.pem') // Cloudflareの証明書ファイルのパス
};

app.prepare().then(() => {
  https.createServer(httpsOptions, (req, res) => {
    const parsedUrl = parse(req.url, true);
    handle(req, res, parsedUrl);
  }).listen(port, (err) => {
    if (err) throw err;
    console.log(
      `> Server listening at https://localhost:${port} as ${
        dev ? 'development' : process.env.NODE_ENV
      }`
    );
  });
});
