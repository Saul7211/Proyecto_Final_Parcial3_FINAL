<?php

declare(strict_types=1);

require_once __DIR__ . '/../vendor/autoload.php';

use App\Repositories\CategoriaRepository;
use App\Repositories\ClienteRepository;
use App\Repositories\FacturaRepository;
use App\Repositories\ProductoRepository;




$categoriaRepository = new CategoriaRepository();
$categorias = $categoriaRepository->findAll();

foreach ($categorias as $categoria) {
    echo "ID: " . $categoria->getId() . " Nombre: " . $categoria->getNombre() . " Descripción: " . $categoria->getDescripcion();
}
echo "<hr>";



$clienteRepository = new ClienteRepository();
$clientes = $clienteRepository->findAll();

foreach ($clientes as $cliente) {

    if ($cliente instanceof App\Entities\PersonaNatural) {
        echo "ID: " . $cliente->getId() . " Nombre: " . $cliente->getNombre() . " Apellidos: " . $cliente->getApellido() . " Correo: " . $cliente->getEmail();
    } elseif ($cliente instanceof App\Entities\PersonaJuridica) {
        echo "ID: " . $cliente->getId() . " Razón Social: " . $cliente->getRazonSocial() . " Correo: " . $cliente->getEmail();
    }
}
echo "<hr>";



$facturaRepository = new FacturaRepository();
$facturas = $facturaRepository->findAll();

foreach ($facturas as $factura) {
    echo "ID: " . $factura->getId() . "  Fecha: " . $factura->getFechaEmision()->format('Y-m-d') . "  Estado: " . $factura->getEstado();
}



$productoRepository = new ProductoRepository();
$productos = $productoRepository->findAll();

foreach ($producto as $productos) {
    echo "id: " . $producto->getId() . "  Nombre: " . $producto->getNombre() . "  Precio: " . $producto->getPrecioUnitario();
}

