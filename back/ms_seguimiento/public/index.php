<?php

use Slim\Factory\AppFactory;

require __DIR__ . '/../vendor/autoload.php';
require __DIR__ . '/../app/Base/database.php';

$app = AppFactory::create();

$app->addBodyParsingMiddleware();
$app->addRoutingMiddleware();
$app->addErrorMiddleware(true, true, true);

$cors = require __DIR__ . '/../app/Base/cors.php';
$app->add($cors);

$rutas = require __DIR__ . '/../app/Presentation/Routers/endpoints.php';
$rutas($app);

$app->run();