<?php

use App\Controllers\SeguimientosController;
use App\Middleware\AuthMiddleware;
use Slim\App;
use Slim\Routing\RouteCollectorProxy;

return function (App $app): void {
    $app->group('/seguimientos', function (RouteCollectorProxy $grupo) {
        $grupo->get('/incapacidad/{id}', [SeguimientosController::class, 'listarPorIncapacidad']);
        $grupo->post('', [SeguimientosController::class, 'crear']);
    })->add(new AuthMiddleware());
};