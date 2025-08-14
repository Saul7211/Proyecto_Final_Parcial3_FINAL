<?php

require __DIR__ . '/../../vendor/autoload.php';

use App\Controllers\ProductoController;

$controller = new ProductoController();
$controller->handle($_SERVER['REQUEST_METHOD']);
