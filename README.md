# Demo: MongoDB con Docker y un programa de prueba

Acompaña a las diapositivas «MongoDB con Docker», «Probarlo desde Node» y «¿Dónde se guardan los datos?».
Necesitas Docker en marcha y Node 20 o superior. No hace falta instalar MongoDB.

## 1. Lanzar MongoDB

```bash
docker run -d --name mi-mongo -p 27017:27017 mongo:8
docker ps
docker logs mi-mongo
```

`docker ps` debe mostrar `mi-mongo` con el puerto `0.0.0.0:27017->27017/tcp`.
La primera vez se descarga la imagen (varios cientos de MB), así que conviene hacer `docker pull mongo:8` antes de clase.

Para mirar dentro con la consola de MongoDB:

```bash
docker exec -it mi-mongo mongosh
```

(`exit` para salir.)

## 2. Probarlo desde Node

Desde esta carpeta (el `package.json` ya trae el driver `mongodb` y `"type": "module"`, que permite usar `import` en un `.js`):

```bash
npm install
node prueba.js
```

Salida esperada:

```
[
  {
    _id: new ObjectId('…'),
    titulo: 'Clase de Docker',
    fecha: 2026-12-01T…
  }
]
```

Ejecútalo otra vez: ahora aparecen **dos** documentos. Los datos siguen en el contenedor mientras exista.

Para ver esos mismos datos dentro del contenedor:

```bash
docker exec -it mi-mongo mongosh prueba --eval "db.eventos.find()"
```

También puedes verlos con MongoDB Compass conectándote a `mongodb://localhost:27017`.

## 3. ¿Y si borras el contenedor?

```bash
docker rm -f mi-mongo
docker run -d --name mi-mongo -p 27017:27017 mongo:8
node prueba.js
```

Vuelve a salir **un solo** documento: los datos se fueron con el contenedor.

**¿Dónde estaban?** MongoDB escribe en la carpeta `/data/db` del contenedor. Sin volumen, esa carpeta vive dentro del
contenedor y se borra con él. Con un volumen, lo que se escribe en `/data/db` se guarda en un volumen que gestiona
Docker en tu máquina (en Linux, en `/var/lib/docker/volumes`; en Mac y Windows, dentro de la máquina virtual de
Docker Desktop), y sobrevive a `docker rm`:

```bash
docker rm -f mi-mongo
docker run -d --name mi-mongo -p 27017:27017 -v mongo-data:/data/db mongo:8
node prueba.js
docker rm -f mi-mongo
docker run -d --name mi-mongo -p 27017:27017 -v mongo-data:/data/db mongo:8
node prueba.js
```

Ahora los documentos se acumulan aunque borres el contenedor: están en el volumen `mongo-data` (`docker volume ls`).

## Limpiar al terminar

```bash
docker rm -f mi-mongo
docker volume rm mongo-data
```

## Si algo falla

| Mensaje | Qué pasa | Solución |
| --- | --- | --- |
| `port is already allocated` | Ya hay un MongoDB local u otro contenedor en el 27017 | Páralo, o usa `-p 27018:27017` y cambia la URI de `prueba.js` a `mongodb://localhost:27018` |
| `ECONNREFUSED 127.0.0.1:27017` | El contenedor no está en marcha o aún está arrancando | `docker ps` y esperar unos segundos |
| `Cannot use import statement outside a module` | Node antiguo y `package.json` sin `"type": "module"` | Añadir `"type": "module"` al `package.json` (o usar Node 22 o superior) |
