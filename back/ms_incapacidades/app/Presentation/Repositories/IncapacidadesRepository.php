<?php

namespace App\Presentation\Repositories;

use App\Models\Incapacidad;

class IncapacidadesRepository
{

    public function listar(array $filtros = [])
    {
        $consulta = Incapacidad::query();

        if (!empty($filtros['empleado_id'])) {
            $consulta->where('empleado_id', (int) $filtros['empleado_id']);
        }

        if (!empty($filtros['fecha'])) {
            $fecha = trim($filtros['fecha']);
            $consulta->where('fecha_inicio', '<=', $fecha)
                ->where('fecha_fin', '>=', $fecha);
        }

        if (!empty($filtros['estado'])) {
            $consulta->where('estado', trim($filtros['estado']));
        }

        if (!empty($filtros['tipo'])) {
            $consulta->where('tipo', trim($filtros['tipo']));
        }

        return $consulta->orderBy('id', 'desc')->get();
    }

    public function buscarPorId(int $id): ?Incapacidad
    {
        return Incapacidad::find($id);
    }

    public function existeCruceFechas(
        int $empleadoId,
        string $fechaInicio,
        string $fechaFin,
        ?int $excluirId = null
    ): bool {
        $consulta = Incapacidad::where('empleado_id', $empleadoId)
            ->where('fecha_inicio', '<=', $fechaFin)
            ->where('fecha_fin', '>=', $fechaInicio);

        if ($excluirId !== null) {
            $consulta->where('id', '!=', $excluirId);
        }

        return $consulta->exists();
    }

    public function crear(array $datos): Incapacidad
    {
        return Incapacidad::create($datos);
    }

    public function actualizar(Incapacidad $incapacidad, array $datos): Incapacidad
    {
        $incapacidad->update($datos);
        return $incapacidad;
    }

    public function cambiarEstado(Incapacidad $incapacidad, string $estado): Incapacidad
    {
        $incapacidad->estado = $estado;
        $incapacidad->save();
        return $incapacidad;
    }
}