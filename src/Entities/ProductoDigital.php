<?php

declare(strict_types=1);

namespace App\Entities;

class ProductoDigital extends Producto
{
    private string $urlDescarga;
    private string $licencia;

    public function __construct(
        string $nombre,
        ?string $descripcion,
        float $precioUnitario,
        int $stock,
        int $idCategoria,
        string $urlDescarga,
        string $licencia,
        ?int $id = null
    ) {
        
        parent::__construct(
            $id, 
            $nombre,
            $descripcion,
            $precioUnitario,
            $stock,
            $idCategoria,
            'DIGITAL' 
        );


        $this->urlDescarga = $urlDescarga;
        $this->licencia = $licencia;
    }

    
    // Métodos getter
    public function getUrlDescarga(): string {
        return $this->urlDescarga;
    }

    public function getLicencia(): string {
        return $this->licencia;
    }

    // Métodos setter
    public function setUrlDescarga(string $urlDescarga): void {
        $this->urlDescarga = $urlDescarga;
    }

    public function setLicencia(string $licencia): void {
        $this->licencia = $licencia;
    }
}
