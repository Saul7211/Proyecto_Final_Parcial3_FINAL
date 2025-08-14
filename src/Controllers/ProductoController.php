<?php

namespace App\Controllers;

use App\Repositories\ProductoRepository;

class ProductoController {
    private ProductoRepository $repo;

    public function __construct() {
        $this->repo = new ProductoRepository();
    }

    public function handle(string $method): void {
        header('Content-Type: application/json');
        switch ($method) {
            case 'GET':
                echo json_encode($this->repo->findAll());
                break;
            default:
                http_response_code(405);
                echo json_encode(['error' => 'Method Not Allowed']);
                break;
        }
    }
}
