// Arrancar mongo sin volumen: docker run -d --name mi-mongo -p 27017:27017 mongo:8

// Arrancar mongo con volumen: docker run -d --name mi-mongo -p 27017:27017 -v mongo-data:/data/db mongo:8

import { MongoClient } from 'mongodb';

const client = new MongoClient('mongodb://localhost:27017');
await client.connect();

const eventos = client.db('prueba').collection('eventos');
await eventos.insertOne({ titulo: 'Clase de Docker', fecha: new Date() });

console.log(await eventos.find().toArray());
await client.close();

// docker exec -it mi-mongo mongosh prueba --eval "db.eventos.find()"