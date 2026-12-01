<?php

use App\Controllers\EmpleadosController;
use App\Middleware\AuthMiddleware;
use Slim\App;
use Slim\Routing\RouteCollectorProxy;

return function (App $app): void {
    $app->group('/empleados', function (RouteCollectorProxy $grupo) {
        $grupo->get('', [EmpleadosController::class, 'listar']);
        $grupo->get('/{id}', [EmpleadosController::class, 'obtenerPorId']);
        $grupo->post('', [EmpleadosController::class, 'crear']);
        $grupo->put('/{id}', [EmpleadosController::class, 'actualizar']);
        $grupo->patch('/{id}/estado', [EmpleadosController::class, 'cambiarEstado']);
    })->add(new AuthMiddleware());
};