<?php

use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use Psr\Http\Server\RequestHandlerInterface as RequestHandler;
use Slim\Psr7\Response as SlimResponse;

return function (Request $peticion, RequestHandler $manejador): Response {
    if ($peticion->getMethod() === 'OPTIONS') {
        $respuesta = new SlimResponse();
    } else {
        $respuesta = $manejador->handle($peticion);
    }

    return $respuesta
        ->withHeader('Access-Control-Allow-Origin', '*')
        ->withHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With')
        ->withHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
};