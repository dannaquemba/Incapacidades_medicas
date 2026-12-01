<?php

use App\Controllers\IncapacidadesController;
use App\Middleware\AuthMiddleware;
use Slim\App;
use Slim\Routing\RouteCollectorProxy;

return function (App $app): void {
    $app->group('/incapacidades', function (RouteCollectorProxy $grupo) {
        $grupo->get('', [IncapacidadesController::class, 'listar']);
        $grupo->get('/{id}', [IncapacidadesController::class, 'obtenerPorId']);
        $grupo->post('', [IncapacidadesController::class, 'crear']);
        $grupo->put('/{id}', [IncapacidadesController::class, 'actualizar']);
        $grupo->patch('/{id}/estado', [IncapacidadesController::class, 'cambiarEstado']);
        $grupo->patch('/{id}/finalizar', [IncapacidadesController::class, 'finalizar']);
    })->add(new AuthMiddleware());
};