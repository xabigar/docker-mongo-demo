import { MongoClient } from 'mongodb';

const client = new MongoClient('mongodb://localhost:27017');
await client.connect();

const eventos = client.db('prueba').collection('eventos');
await eventos.insertOne({ titulo: 'Clase de Docker', fecha: new Date() });

console.log(await eventos.find().toArray());
await client.close();
