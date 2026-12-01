<?php

namespace App\Presentation\Repositories;

use App\Models\Empleado;

class EmpleadosRepository
{
    public function listar(array $filtros = [])
    {
        $consulta = Empleado::query();

        if (!empty($filtros['documento'])) {
            $consulta->where('documento', 'LIKE', '%' . trim($filtros['documento']) . '%');
        }

        if (!empty($filtros['area'])) {
            $consulta->where('area', trim($filtros['area']));
        }

        if (!empty($filtros['estado'])) {
            $consulta->where('estado', trim($filtros['estado']));
        }

        return $consulta->orderBy('id', 'desc')->get();
    }

    public function buscarPorId(int $id): ?Empleado
    {
        return Empleado::find($id);
    }

    public function buscarPorDocumento(string $documento, ?int $excluirId = null): ?Empleado
    {
        $consulta = Empleado::where('documento', $documento);

        if ($excluirId !== null) {
            $consulta->where('id', '!=', $excluirId);
        }

        return $consulta->first();
    }

    public function buscarPorCorreo(string $correo, ?int $excluirId = null): ?Empleado
    {
        $consulta = Empleado::where('correo', $correo);

        if ($excluirId !== null) {
            $consulta->where('id', '!=', $excluirId);
        }

        return $consulta->first();
    }

    public function crear(array $datos): Empleado
    {
        return Empleado::create($datos);
    }

    public function actualizar(Empleado $empleado, array $datos): Empleado
    {
        $empleado->update($datos);
        return $empleado;
    }

    public function cambiarEstado(Empleado $empleado, string $estado): Empleado
    {
        $empleado->estado = $estado;
        $empleado->save();
        return $empleado;
    }
}