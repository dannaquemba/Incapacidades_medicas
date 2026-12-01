<?php

namespace App\Presentation\Repositories;

use App\Models\Seguimiento;

class SeguimientosRepository
{
    public function listarPorIncapacidad(int $incapacidadId)
    {
        return Seguimiento::where('incapacidad_id', $incapacidadId)
            ->orderBy('fecha', 'desc')
            ->orderBy('id', 'desc')
            ->get();
    }

    public function crear(array $datos): Seguimiento
    {
        return Seguimiento::create($datos);
    }
}