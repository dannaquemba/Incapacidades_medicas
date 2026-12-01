<?php

namespace App\Controllers;

use App\Presentation\Repositories\EmpleadosRepository;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

class EmpleadosController
{
    private EmpleadosRepository $repositorio;

    public function __construct()
    {
        $this->repositorio = new EmpleadosRepository();
    }

    // GET /empleados
    public function listar(Request $peticion, Response $respuesta): Response
    {
        try {
            $parametros = $peticion->getQueryParams();
            $empleados = $this->repositorio->listar($parametros);

            return $this->responderJson($respuesta, true, 'Lista de empleados obtenida.', $empleados, 200);
        } catch (\Throwable $error) {
            return $this->responderJson($respuesta, false, 'Error interno: ' . $error->getMessage(), null, 500);
        }
    }

    // GET /empleados/{id}
    public function obtenerPorId(Request $peticion, Response $respuesta, array $argumentos): Response
    {
        try {
            $id = (int) ($argumentos['id'] ?? 0);
            $empleado = $this->repositorio->buscarPorId($id);

            if (!$empleado) {
                return $this->responderJson($respuesta, false, 'Empleado no encontrado.', null, 404);
            }

            return $this->responderJson($respuesta, true, 'Empleado encontrado.', $empleado, 200);
        } catch (\Throwable $error) {
            return $this->responderJson($respuesta, false, 'Error interno: ' . $error->getMessage(), null, 500);
        }
    }

    // POST /empleados
    public function crear(Request $peticion, Response $respuesta): Response
    {
        try {
            $cuerpo = $peticion->getParsedBody() ?? [];
            $errorValidacion = $this->validarDatosEmpleado($cuerpo);

            if ($errorValidacion !== null) {
                return $this->responderJson(
                    $respuesta,
                    false,
                    $errorValidacion['mensaje'],
                    null,
                    $errorValidacion['codigo']
                );
            }

            $documento = trim($cuerpo['documento']);
            $correo = trim($cuerpo['correo']);

            if ($this->repositorio->buscarPorDocumento($documento)) {
                return $this->responderJson($respuesta, false, 'Ya existe un empleado con ese documento.', null, 422);
            }

            if ($this->repositorio->buscarPorCorreo($correo)) {
                return $this->responderJson($respuesta, false, 'Ya existe un empleado con ese correo.', null, 422);
            }

            $datosGuardar = [
                'nombres' => trim($cuerpo['nombres']),
                'apellidos' => trim($cuerpo['apellidos']),
                'documento' => $documento,
                'correo' => $correo,
                'telefono' => trim($cuerpo['telefono']),
                'cargo' => trim($cuerpo['cargo']),
                'area' => trim($cuerpo['area']),
                'fecha_ingreso' => trim($cuerpo['fecha_ingreso']),
                'estado' => $cuerpo['estado'] ?? 'activo'
            ];

            $empleado = $this->repositorio->crear($datosGuardar);

            return $this->responderJson($respuesta, true, 'Empleado registrado correctamente.', $empleado, 201);
        } catch (\Throwable $error) {
            return $this->responderJson($respuesta, false, 'Error interno: ' . $error->getMessage(), null, 500);
        }
    }

    // PUT /empleados/{id}
    public function actualizar(Request $peticion, Response $respuesta, array $argumentos): Response
    {
        try {
            $id = (int) ($argumentos['id'] ?? 0);
            $empleado = $this->repositorio->buscarPorId($id);

            if (!$empleado) {
                return $this->responderJson($respuesta, false, 'Empleado no encontrado.', null, 404);
            }

            $cuerpo = $peticion->getParsedBody() ?? [];
            $errorValidacion = $this->validarDatosEmpleado($cuerpo);

            if ($errorValidacion !== null) {
                return $this->responderJson(
                    $respuesta,
                    false,
                    $errorValidacion['mensaje'],
                    null,
                    $errorValidacion['codigo']
                );
            }

            $documento = trim($cuerpo['documento']);
            $correo = trim($cuerpo['correo']);
            
            if ($this->repositorio->buscarPorDocumento($documento, $id)) {
                return $this->responderJson($respuesta, false, 'El documento pertenece a otro empleado.', null, 422);
            }

            if ($this->repositorio->buscarPorCorreo($correo, $id)) {
                return $this->responderJson($respuesta, false, 'El correo pertenece a otro empleado.', null, 422);
            }

            $datosActualizar = [
                'nombres' => trim($cuerpo['nombres']),
                'apellidos' => trim($cuerpo['apellidos']),
                'documento' => $documento,
                'correo' => $correo,
                'telefono' => trim($cuerpo['telefono']),
                'cargo' => trim($cuerpo['cargo']),
                'area' => trim($cuerpo['area']),
                'fecha_ingreso' => trim($cuerpo['fecha_ingreso']),
                'estado' => $cuerpo['estado'] ?? $empleado->estado
            ];

            $actualizado = $this->repositorio->actualizar($empleado, $datosActualizar);

            return $this->responderJson($respuesta, true, 'Empleado actualizado correctamente.', $actualizado, 200);
        } catch (\Throwable $error) {
            return $this->responderJson($respuesta, false, 'Error interno: ' . $error->getMessage(), null, 500);
        }
    }
    public function cambiarEstado(Request $peticion, Response $respuesta, array $argumentos): Response
    {
        try {
            $id = (int) ($argumentos['id'] ?? 0);
            $empleado = $this->repositorio->buscarPorId($id);

            if (!$empleado) {
                return $this->responderJson($respuesta, false, 'Empleado no encontrado.', null, 404);
            }

            $cuerpo = $peticion->getParsedBody() ?? [];
            $estado = trim($cuerpo['estado'] ?? '');

            if ($estado === '') {
                return $this->responderJson($respuesta, false, 'Debe indicar el nuevo estado.', null, 400);
            }

            if (!in_array($estado, ['activo', 'inactivo'], true)) {
                return $this->responderJson($respuesta, false, 'Estado no válido. Use activo o inactivo.', null, 422);
            }

            $actualizado = $this->repositorio->cambiarEstado($empleado, $estado);

            return $this->responderJson($respuesta, true, 'Estado del empleado actualizado.', $actualizado, 200);
        } catch (\Throwable $error) {
            return $this->responderJson($respuesta, false, 'Error interno: ' . $error->getMessage(), null, 500);
        }
    }

    // Valida campos obligatorios, correo, fecha y estado
    private function validarDatosEmpleado(array $datos): ?array
    {
        $obligatorios = ['nombres', 'apellidos', 'documento', 'correo', 'telefono', 'cargo', 'area', 'fecha_ingreso'];

        foreach ($obligatorios as $campo) {
            if (empty(trim((string) ($datos[$campo] ?? '')))) {
                return [
                    'codigo' => 400,
                    'mensaje' => "El campo '{$campo}' es obligatorio."
                ];
            }
        }

        if (!filter_var(trim($datos['correo']), FILTER_VALIDATE_EMAIL)) {
            return [
                'codigo' => 422,
                'mensaje' => 'El formato del correo electrónico no es válido.'
            ];
        }

        if (!$this->esFechaValida(trim($datos['fecha_ingreso']))) {
            return [
                'codigo' => 422,
                'mensaje' => 'La fecha de ingreso no es válida. Use el formato AAAA-MM-DD.'
            ];
        }

        if (isset($datos['estado']) && !in_array($datos['estado'], ['activo', 'inactivo'], true)) {
            return [
                'codigo' => 422,
                'mensaje' => 'El estado debe ser activo o inactivo.'
            ];
        }

        return null;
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