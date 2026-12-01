<?php

namespace App\Controllers;

use App\Presentation\Repositories\SeguimientosRepository;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

class SeguimientosController
{
    private SeguimientosRepository $repositorio;

    private array $estadosPermitidos = [
        'registrada',
        'en_revision',
        'aprobada',
        'rechazada',
        'finalizada'
    ];

    public function __construct()
    {
        $this->repositorio = new SeguimientosRepository();
    }

    // GET /seguimientos/incapacidad/{id}
    public function listarPorIncapacidad(Request $peticion, Response $respuesta, array $argumentos): Response
    {
        try {
            $incapacidadId = (int) ($argumentos['id'] ?? 0);

            if ($incapacidadId <= 0) {
                return $this->responderJson($respuesta, false, 'El ID de incapacidad no es válido.', null, 400);
            }

            $historial = $this->repositorio->listarPorIncapacidad($incapacidadId);

            return $this->responderJson($respuesta, true, 'Historial de seguimientos obtenido.', $historial, 200);
        } catch (\Throwable $error) {
            return $this->responderJson($respuesta, false, 'Error interno: ' . $error->getMessage(), null, 500);
        }
    }

    // POST /seguimientos
    public function crear(Request $peticion, Response $respuesta): Response
    {
        try {
            $cuerpo = $peticion->getParsedBody() ?? [];

            $incapacidadId = (int) ($cuerpo['incapacidad_id'] ?? 0);
            $comentario = trim((string) ($cuerpo['comentario'] ?? ''));
            $estado = trim((string) ($cuerpo['estado'] ?? ''));
            $fecha = trim((string) ($cuerpo['fecha'] ?? date('Y-m-d')));

            if ($incapacidadId <= 0) {
                return $this->responderJson($respuesta, false, 'El campo incapacidad_id es obligatorio y debe ser válido.', null, 400);
            }

            if ($comentario === '') {
                return $this->responderJson($respuesta, false, 'El comentario no puede estar vacío.', null, 400);
            }

            if ($estado === '') {
                return $this->responderJson($respuesta, false, 'El estado es obligatorio.', null, 400);
            }

            if (!in_array($estado, $this->estadosPermitidos, true)) {
                return $this->responderJson($respuesta, false, 'El estado indicado no es válido.', null, 422);
            }

            if (!$this->esFechaValida($fecha)) {
                return $this->responderJson($respuesta, false, 'La fecha debe tener formato AAAA-MM-DD.', null, 422);
            }

            $usuarioAutenticado = $peticion->getAttribute('usuario_autenticado');
            $usuarioResponsable = $usuarioAutenticado->usuario;

            $seguimiento = $this->repositorio->crear([
                'incapacidad_id' => $incapacidadId,
                'fecha' => $fecha,
                'comentario' => $comentario,
                'estado' => $estado,
                'usuario_responsable' => $usuarioResponsable
            ]);

            return $this->responderJson($respuesta, true, 'Seguimiento registrado correctamente.', $seguimiento, 201);
        } catch (\Throwable $error) {
            return $this->responderJson($respuesta, false, 'Error interno: ' . $error->getMessage(), null, 500);
        }
    }

    private function esFechaValida(string $fecha): bool
    {
        $objetoFecha = \DateTime::createFromFormat('Y-m-d', $fecha);
        return $objetoFecha && $objetoFecha->format('Y-m-d') === $fecha;
    }

    private function responderJson(
        Response $respuesta,
        bool $exito,
        string $mensaje,
        mixed $datos = null,
        int $codigo = 200
    ): Response {
        $contenido = json_encode([
            'exito' => $exito,
            'mensaje' => $mensaje,
            'datos' => $datos
        ], JSON_UNESCAPED_UNICODE);

        $respuesta->getBody()->write($contenido);

        return $respuesta
            ->withHeader('Content-Type', 'application/json')
            ->withStatus($codigo);
    }
}