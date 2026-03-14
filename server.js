const http = require('http');
const fs = require('fs').promises;
const path = require('path');

const PUERTO = 3000;
const ARCHIVO_PRODUCTOS = path.join(__dirname, 'productos.txt');

const servidor = http.createServer(async (req, res) => {

    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
    }

    if (req.url === '/' && req.method === 'GET') {
        try {
            const html = await fs.readFile(path.join(__dirname, 'index.html'), 'utf-8');
            res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
            res.end(html);
        } catch (error) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'No se pudo cargar la pagina' }));
        }
        return;
    }

    if (req.url.startsWith('/css/') && req.method === 'GET') {
        try {
            const archivo = path.join(__dirname, req.url);
            const contenido = await fs.readFile(archivo, 'utf-8');
            res.writeHead(200, { 'Content-Type': 'text/css' });
            res.end(contenido);
        } catch (error) {
            res.writeHead(404, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Archivo no encontrado' }));
        }
        return;
    }

    if (req.url === '/productos') {

        if (req.method === 'GET') {
            try {
                const contenido = await fs.readFile(ARCHIVO_PRODUCTOS, 'utf-8');
                const lineas = contenido.trim().split('\n');
                const productos = [];

                for (let i = 0; i < lineas.length; i++) {
                    const partes = lineas[i].split(',');
                    const nombre = partes[0].trim();
                    const precio = parseInt(partes[1].trim());
                    productos.push({ nombre: nombre, precio: precio });
                }

                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify(productos));
            } catch (error) {
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Error al leer los productos' }));
            }
            return;
        }

        if (req.method === 'POST') {
            let body = '';

            req.on('data', (pedazo) => {
                body = body + pedazo;
            });

            req.on('end', async () => {
                try {
                    const datos = JSON.parse(body);

                    if (!datos.nombre || !datos.precio) {
                        res.writeHead(400, { 'Content-Type': 'application/json' });
                        res.end(JSON.stringify({ error: 'Faltan datos: nombre y precio son obligatorios' }));
                        return;
                    }

                    const nuevaLinea = '\n' + datos.nombre + ', ' + datos.precio;
                    await fs.appendFile(ARCHIVO_PRODUCTOS, nuevaLinea, 'utf-8');

                    res.writeHead(201, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ mensaje: 'Producto agregado', producto: datos }));
                } catch (error) {
                    res.writeHead(400, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: 'JSON invalido' }));
                }
            });
            return;
        }

        res.writeHead(405, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Metodo no permitido. Solo GET y POST.' }));
        return;
    }

    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Ruta no encontrada' }));
});

servidor.listen(PUERTO, () => {
    console.log('Servidor corriendo en http://localhost:' + PUERTO);
});
