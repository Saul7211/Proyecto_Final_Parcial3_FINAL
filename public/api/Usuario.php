<?php

// public/api/Usuario.php

require_once __DIR__ . '/../../vendor/autoload.php';

use App\Controllers\UsuarioController;
use LDAP\Result;

$controller = new UsuarioController();

// ✅ La llamada debe ser sin argumentos
     header('Content-Type: application/json');
    $method = $_SERVER['REQUEST_METHOD'];