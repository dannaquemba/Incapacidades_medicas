<?php

namespace App\Controllers;

use App\Presentation\Repositories\IncapacidadesRepository;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

class IncapacidadesController
{
    private IncapacidadesRepository $repositorio;

    private array $tiposPermitidos = [
        'enfermedad_general',
        'accidente_laboral',
        'licencia_medica',
        'incapacidad_temporal'
    ];

    private array $estadosPermitidos = [
        'registrada',
        'en_revision',
        'aprobada',
        'rechazada',
        'finalizada'
    ];

    public function __construct()
    {
        $this->repositorio = new IncapacidadesRepository();
    }

    // GET /incapacidades
    public function listar(Request $peticion, Response $respuesta): Response
    {
        try {
            $parametros = $peticion->getQueryParams();
            $incapacidades = $this->repositorio->listar($parametros);

            return $this->responderJson($respuesta, true, 'Lista de incapacidades obtenida.', $incapacidades, 200);
        } catch (\Throwable $error) {
            return $this->responderJson($respuesta, false, 'Error interno: ' . $error->getMessage(), null, 500);
        }
    }

    // GET /incapacidades/{id}
    public function obtenerPorId(Request $peticion, Response $respuesta, array $argumentos): Response
    {
        try {
            $id = (int) ($argumentos['id'] ?? 0);
            $incapacidad = $this->repositorio->buscarPorId($id);

            if (!$incapacidad) {
                return $this->responderJson($respuesta, false, 'Incapacidad no encontrada.', null, 404);
            }

            return $this->responderJson($respuesta, true, 'Incapacidad encontrada.', $incapacidad, 200);
        } catch (\Throwable $error) {
            return $this->responderJson($respuesta, false, 'Error interno: ' . $error->getMessage(), null, 500);
        }
    }

    // POST /incapacidades
    public function crear(Request $peticion, Response $respuesta): Response
    {
        try {
            $cuerpo = $peticion->getParsedBody() ?? [];

            $obligatorios = ['empleado_id', 'fecha_inicio', 'fecha_fin', 'tipo', 'diagnostico_general', 'entidad_medica'];
            foreach ($obligatorios as $campo) {
                if (empty(trim((string) ($cuerpo[$campo] ?? '')))) {
                    return $this->responderJson($respuesta, false, "El campo '{$campo}' es obligatorio.", null, 400);
                }
            }

            $empleadoId = (int) $cuerpo['empleado_id'];
            if (!$this->validarEmpleadoExiste($empleadoId)) {
                return $this->responderJson($respuesta, false, 'El empleado indicado no es válido.', null, 422);
            }

            $fechaInicio = trim($cuerpo['fecha_inicio']);
            $fechaFin = trim($cuerpo['fecha_fin']);

            $errorFechas = $this->validarFechas($fechaInicio, $fechaFin);
            if ($errorFechas !== null) {
                return $this->responderJson($respuesta, false, $errorFechas, null, 422);
            }

            $tipo = trim($cuerpo['tipo']);
            if (!in_array($tipo, $this->tiposPermitidos, true)) {
                return $this->responderJson($respuesta, false, 'El tipo de incapacidad no es válido.', null, 422);
            }

            $estado = trim($cuerpo['estado'] ?? 'registrada');
            if (!in_array($estado, $this->estadosPermitidos, true)) {
                return $this->responderJson($respuesta, false, 'El estado de incapacidad no es válido.', null, 422);
            }

            if ($this->repositorio->existeCruceFechas($empleadoId, $fechaInicio, $fechaFin)) {
                return $this->responderJson(
                    $respuesta,
                    false,
                    'El empleado ya tiene una incapacidad registrada que se cruza con esas fechas.',
                    null,
                    422
                );
            }

            $dias = $this->calcularDiasIncapacidad($fechaInicio, $fechaFin);

            $datosGuardar = [
                'empleado_id' => $empleadoId,
                'fecha_inicio' => $fechaInicio,
                'fecha_fin' => $fechaFin,
                'tipo' => $tipo,
                'diagnostico_general' => trim($cuerpo['diagnostico_general']),
                'entidad_medica' => trim($cuerpo['entidad_medica']),
                'observaciones' => isset($cuerpo['observaciones']) ? trim($cuerpo['observaciones']) : null,
                'dias_incapacidad' => $dias,
                'estado' => $estado
            ];

            $incapacidad = $this->repositorio->crear($datosGuardar);

            return $this->responderJson($respuesta, true, 'Incapacidad registrada correctamente.', $incapacidad, 201);
        } catch (\Throwable $error) {
            return $this->responderJson($respuesta, false, 'Error interno: ' . $error->getMessage(), null, 500);
        }
    }

    // PUT /incapacidades/{id}
    public function actualizar(Request $peticion, Response $respuesta, array $argumentos): Response
    {
        try {
            $id = (int) ($argumentos['id'] ?? 0);
            $incapacidad = $this->repositorio->buscarPorId($id);

            if (!$incapacidad) {
                return $this->responderJson($respuesta, false, 'Incapacidad no encontrada.', null, 404);
            }
            if ($incapacidad->estado === 'finalizada') {
                return $this->responderJson(
                    $respuesta,
                    false,
                    'No se puede editar una incapacidad finalizada. Reábrala desde Seguimiento cambiando su estado.',
                    null,
                    422
                );
            }

            $cuerpo = $peticion->getParsedBody() ?? [];

            $fechaInicio = trim($cuerpo['fecha_inicio'] ?? $incapacidad->fecha_inicio);
            $fechaFin = trim($cuerpo['fecha_fin'] ?? $incapacidad->fecha_fin);

            $errorFechas = $this->validarFechas($fechaInicio, $fechaFin);
            if ($errorFechas !== null) {
                return $this->responderJson($respuesta, false, $errorFechas, null, 422);
            }

            if ($this->repositorio->existeCruceFechas($incapacidad->empleado_id, $fechaInicio, $fechaFin, $id)) {
                return $this->responderJson(
                    $respuesta,
                    false,
                    'Las nuevas fechas se cruzan con otra incapacidad del mismo empleado.',
                    null,
                    422
                );
            }

            $estado = trim($cuerpo['estado'] ?? $incapacidad->estado);
            if (!in_array($estado, $this->estadosPermitidos, true)) {
                return $this->responderJson($respuesta, false, 'El estado indicado no es válido.', null, 422);
            }

            $tipo = trim($cuerpo['tipo'] ?? $incapacidad->tipo);
            if (!in_array($tipo, $this->tiposPermitidos, true)) {
                return $this->responderJson($respuesta, false, 'El tipo de incapacidad no es válido.', null, 422);
            }

            $datosActualizar = [
                'fecha_inicio' => $fechaInicio,
                'fecha_fin' => $fechaFin,
                'dias_incapacidad' => $this->calcularDiasIncapacidad($fechaInicio, $fechaFin),
                'observaciones' => array_key_exists('observaciones', $cuerpo)
                    ? trim((string) $cuerpo['observaciones'])
                    : $incapacidad->observaciones,
                'estado' => $estado,
                'tipo' => $tipo,
                'diagnostico_general' => trim($cuerpo['diagnostico_general'] ?? $incapacidad->diagnostico_general),
                'entidad_medica' => trim($cuerpo['entidad_medica'] ?? $incapacidad->entidad_medica)
            ];

            $actualizada = $this->repositorio->actualizar($incapacidad, $datosActualizar);

            return $this->responderJson($respuesta, true, 'Incapacidad actualizada correctamente.', $actualizada, 200);
        } catch (\Throwable $error) {
            return $this->responderJson($respuesta, false, 'Error interno: ' . $error->getMessage(), null, 500);
        }
    }

    public function cambiarEstado(Request $peticion, Response $respuesta, array $argumentos): Response
    {
        try {
            $id = (int) ($argumentos['id'] ?? 0);
            $incapacidad = $this->repositorio->buscarPorId($id);

            if (!$incapacidad) {
                return $this->responderJson($respuesta, false, 'Incapacidad no encontrada.', null, 404);
            }

            $cuerpo = $peticion->getParsedBody() ?? [];
            $estado = trim($cuerpo['estado'] ?? '');

            if ($estado === '') {
                return $this->responderJson($respuesta, false, 'Debe indicar el nuevo estado.', null, 400);
            }

            if (!in_array($estado, $this->estadosPermitidos, true)) {
                return $this->responderJson($respuesta, false, 'Estado no válido.', null, 422);
            }

            $actualizada = $this->repositorio->cambiarEstado($incapacidad, $estado);

            return $this->responderJson($respuesta, true, 'Estado de la incapacidad actualizado.', $actualizada, 200);
        } catch (\Throwable $error) {
            return $this->responderJson($respuesta, false, 'Error interno: ' . $error->getMessage(), null, 500);
        }
    }

    public function finalizar(Request $peticion, Response $respuesta, array $argumentos): Response
    {
        try {
            $id = (int) ($argumentos['id'] ?? 0);
            $incapacidad = $this->repositorio->buscarPorId($id);

            if (!$incapacidad) {
                return $this->responderJson($respuesta, false, 'Incapacidad no encontrada.', null, 404);
            }

            if ($incapacidad->estado === 'finalizada') {
                return $this->responderJson($respuesta, false, 'La incapacidad ya se encuentra finalizada.', null, 422);
            }

            $actualizada = $this->repositorio->cambiarEstado($incapacidad, 'finalizada');

            return $this->responderJson($respuesta, true, 'Incapacidad finalizada correctamente.', $actualizada, 200);
        } catch (\Throwable $error) {
            return $this->responderJson($respuesta, false, 'Error interno: ' . $error->getMessage(), null, 500);
        }
    }

    private function validarEmpleadoExiste(int $empleadoId): bool
    {
        return $empleadoId > 0;
    }

    private function validarFechas(string $fechaInicio, string $fechaFin): ?string
    {
        if (!$this->esFechaValida($fechaInicio) || !$this->esFechaValida($fechaFin)) {
            return 'Las fechas deben ser válidas en formato AAAA-MM-DD.';
        }

        if ($fechaFin < $fechaInicio) {
            return 'La fecha de fin no puede ser menor que la fecha de inicio.';
        }

        return null;
    }

    private function esFechaValida(string $fecha): bool
    {
        $objetoFecha = \DateTime::createFromFormat('Y-m-d', $fecha);
        return $objetoFecha && $objetoFecha->format('Y-m-d') === $fecha;
    }

    private function calcularDiasIncapacidad(string $fechaInicio, string $fechaFin): int
    {
        $inicio = new \DateTime($fechaInicio);
        $fin = new \DateTime($fechaFin);
        $diferencia = $inicio->diff($fin);

        return $diferencia->days + 1;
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