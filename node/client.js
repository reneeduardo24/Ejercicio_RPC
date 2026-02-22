const path = require("path");
const grpc = require("@grpc/grpc-js"); //importar gRPC para Node.js
const protoLoader = require("@grpc/proto-loader"); //cargar el archivo .proto
const PROTO_PATH = path.join(__dirname, "..", "proto", "cart.proto");

const packageDef = protoLoader.loadSync(PROTO_PATH, //carga .proto y genera definiciones de paquete
  { 
    keepCase: true, 
    defaults: true // fuerza a usar valores por defecto para campos opcionales
  }); 

const cartProto = grpc.loadPackageDefinition(packageDef).cart; //convierte el archivo .proto en una API usable

const client = new cartProto.CartService("localhost:50051", grpc.credentials.createInsecure()); //crea un cliente gRPC que se conecta al servidor en localhost

const request = {
  productos: [
    { clave: "A1", nombre: "Teclado", precio_unitario: 350.0, cantidad: 2 },
    { clave: "B2", nombre: "Mouse", precio_unitario: 200.0, cantidad: 1 },
  ],
};

client.CalculateTotal(request, (err, res) => {
  if (err) return console.error("Error RPC:", err.message);
  console.log("Respuesta del servidor:", res);
});