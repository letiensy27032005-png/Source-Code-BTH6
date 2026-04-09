const http = require('http');
const fs = require('fs');
const url = require('url');
const path = require('path');

const AppEmitter = require('./events/AppEmitter');
const TextTransform = require('./streams/TextTransform');
const EchoDuplex = require('./streams/EchoDuplex');

const emitter = new AppEmitter();

const server = http.createServer((req, res) => {
    const parsedUrl = url.parse(req.url, true);
    const pathname = parsedUrl.pathname;

 if (pathname === '/style.css') {
    const css = fs.readFileSync('./public/style.css');
    res.writeHead(200, { 'Content-Type': 'text/css' });
    return res.end(css);
}

    // ===== TRANG CHÍNH =====
    if (pathname === '/') {
        const html = fs.readFileSync('./views/index.html');
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        return res.end(html);
    }

    // ===== EVENTS =====
    else if (pathname === '/events') {
        const html = fs.readFileSync('./views/events.html');
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        return res.end(html);
    }

    // ===== REQUEST =====
    else if (pathname === '/request') {
    const html = fs.readFileSync('./views/request.html');

    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });

    res.write(html);

    res.write(`
        <div class="box"><h3>URL: ${req.url}</h3></div>
        <div class="box"><h3>Method: ${req.method}</h3></div>
        <div class="box">
            <pre>${JSON.stringify(req.headers, null, 2)}</pre>
        </div>
    `);

    res.end();
}

    // ===== STREAMS =====
    else if (pathname === '/streams') {
        const html = fs.readFileSync('./views/streams.html');
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        return res.end(html);
    }

    // ===== JSON =====
    else if (pathname === '/json') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({
        message: "Danh sách phòng khách sạn",
        rooms: [
            {
                id: 1,
                name: "Phòng đơn",
                price: "300k",
                image: "http://localhost:3000/images/single.jpg"
            },
            {
                id: 2,
                name: "Phòng đôi",
                price: "400k",
                image: "http://localhost:3000/images/double.jpg"
            }
        ]
    }));
}

    // ===== IMAGE =====
    else if (pathname.startsWith('/images/')) {
    const filePath = path.join(__dirname, 'public/images/hotel.jpg');
     const imgPath = path.join(__dirname, 'public/images/hotel.jpg');
    const ext = path.extname(filePath);

    let contentType = 'image/jpeg';
    if (ext === '.png') contentType = 'image/png';

    res.writeHead(200, { 'Content-Type': contentType });

    fs.createReadStream(filePath)
        .on('error', () => {
            res.writeHead(404);
            res.end('Không tìm thấy ảnh');
        })
        .pipe(res);
}

    // ===== EVENT =====
    else if (pathname === '/event') {
        emitter.emit('bookRoom', 'Phòng VIP');

        res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
        return res.end('Event đặt phòng đã được kích hoạt!');
    }

    // ===== DOWNLOAD LOG =====
    else if (pathname === '/download-log') {
        const logPath = './data/log.txt';
        res.writeHead(200, {
            'Content-Type': 'text/plain; charset=utf-8',
            'Content-Disposition': 'attachment; filename=log.txt'
        });
        return fs.createReadStream(logPath).pipe(res);
    }

    // ===== READABLE =====
    else if (pathname === '/read-file') {
        res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
        return fs.createReadStream('./data/story.txt', 'utf-8').pipe(res);
    }

    // ===== WRITABLE =====
    else if (pathname === '/write-file' && req.method === 'POST') {
        let body = '';

        req.on('data', chunk => body += chunk.toString());

        req.on('end', () => {
            const decoded = decodeURIComponent(body.replace(/\+/g, ' '));

            fs.writeFileSync('./data/log.txt', decoded + '\n', { flag: 'a' });

            res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
            res.end('Đã ghi dữ liệu: ' + decoded);
        });

        return;
    }

    // ===== TRANSFORM =====
    else if (pathname === '/transform') {
        const transform = new TextTransform();
        res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
        return req.pipe(transform).pipe(res);
    }

    // ===== DUPLEX =====
    else if (pathname === '/duplex') {
        const duplex = new EchoDuplex();
        res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
        return req.pipe(duplex).pipe(res);
    }

    // ===== 404 =====
    else {
        res.writeHead(404);
        res.end('Not Found');
    }
});


server.listen(3000, () => {
    console.log('Server running at http://localhost:3000');
});