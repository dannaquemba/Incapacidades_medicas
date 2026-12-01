<?php

namespace App\Middleware;

use App\Models\Usuario;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use Psr\Http\Server\RequestHandlerInterface as RequestHandler;
use Slim\Psr7\Response as SlimResponse;

class AuthMiddleware
{
    public function __invoke(Request $peticion, RequestHandler $manejador): Response
    {
        $encabezado = $peticion->getHeaderLine('Authorization');
        $token = '';
        
        if (preg_match('/Bearer\s+(.*)$/i', $encabezado, $coincidencias)) {
            $token = trim($coincidencias[1]);
        }

        if ($token === '') {
            return $this->responderNoAutorizado('Acceso no autorizado. Token requerido.');
        }

        $usuario = $this->validarTokenEnAuth($token);

        if (!$usuario) {
            return $this->responderNoAutorizado('Token inválido o sesión expirada.');
        }

        $peticion = $peticion->withAttribute('usuario_autenticado', $usuario);

        return $manejador->handle($peticion);
    }

    private function validarTokenEnAuth(string $token): ?Usuario
    {
        return Usuario::where('token', $token)
            ->where('sesion_activa', true)
            ->where('estado', 'activo')
            ->first();
    }

    private function responderNoAutorizado(string $mensaje): Response
    {
        $respuesta = new SlimResponse();
        $contenido = json_encode([
            'exito' => false,
            'mensaje' => $mensaje,
            'datos' => null
        ], JSON_UNESCAPED_UNICODE);

        $respuesta->getBody()->write($contenido);

        return $respuesta
            ->withHeader('Content-Type', 'application/json')
            ->withStatus(401);
    }
}