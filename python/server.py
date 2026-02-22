from concurrent import futures
import grpc

import cart_pb2
import cart_pb2_grpc

#define qué métodos RPC debes implementar.
class CartService(cart_pb2_grpc.CartServiceServicer):
    def CalculateTotal(self, request, context): # Implementa la lógica del método RPC
        productos = request.productos # lista de productos

        # Regla 1: lista no vacía
        if len(productos) == 0:
            return cart_pb2.CartResponse(
                ok=False,
                total=0.0,
                mensaje="Error: la lista de productos está vacía."
            )

        total = 0.0

        # Reglas 2 y 3: precio_unitario > 0 y cantidad > 0
        for i, p in enumerate(productos, start=1):
            if p.precio_unitario <= 0:
                return cart_pb2.CartResponse(
                    ok=False,
                    total=0.0,
                    mensaje=f"Error: producto #{i} ('{p.nombre}') tiene precio_unitario <= 0."
                )

            if p.cantidad <= 0:
                return cart_pb2.CartResponse(
                    ok=False,
                    total=0.0,
                    mensaje=f"Error: producto #{i} ('{p.nombre}') tiene cantidad <= 0."
                )

            total += p.precio_unitario * p.cantidad #calculo total

        return cart_pb2.CartResponse(
            ok=True,
            total=total,
            mensaje="OK"
        )

#arranque del servidor gRPC
def serve():
    server = grpc.server(futures.ThreadPoolExecutor(max_workers=4)) #puede manejar hasta 4 solicitudes concurrentes
    cart_pb2_grpc.add_CartServiceServicer_to_server(CartService(), server) #registra el servicio CartService en el servidor gRPC

    server.add_insecure_port("[::]:50051")  # escucha solicitudes gRPC
    server.start() #inicia el servidor gRPC
    print("Servidor gRPC escuchando en 0.0.0.0:50051")
    server.wait_for_termination() #mantiene el servidor en ejecución hasta que se detenga manualmente (Ctrl+C)


if __name__ == "__main__":
    serve()