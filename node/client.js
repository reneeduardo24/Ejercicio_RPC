const path = require("path");
const grpc = require("@grpc/grpc-js");
const protoLoader = require("@grpc/proto-loader");

const PROTO_PATH = path.join(__dirname, "..", "proto", "cart.proto");

const packageDef = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

const cartProto = grpc.loadPackageDefinition(packageDef).cart;

const client = new cartProto.CartService(
  "localhost:50051",
  grpc.credentials.createInsecure()
);

// Caso válido (debe regresar OK + total)
const request = {
  productos: [
    { clave: "A1", nombre: "Teclado", precio_unitario: 350.0, cantidad: 2 },
    { clave: "B2", nombre: "Mouse", precio_unitario: 200.0, cantidad: 1 },
  ],
};

// Para probar error, descomenta uno:
// request.productos = []; // lista vacía
// request.productos[0].precio_unitario = 0; // precio inválido
// request.productos[0].cantidad = 0; // cantidad inválida

client.CalculateTotal(request, (err, res) => {
  if (err) {
    console.error("Error RPC:", err.message);
    return;
  }
  console.log("Respuesta del servidor:", res);
  // res.ok, res.total, res.mensaje
});