<?php
declare(strict_types=1);

namespace App\entities;

class Categoria
{
    protected int $id; 
    private string $nombre;
    private string $descripcion; 
    private bool $estado; 
    private ?int $idDerivado; 

    public function __construct(
        ?int $id, 
        string $nombre,
        ?string $descripcion,
        bool $estado = true,
        ?int $idDerivado
    ) {
        $this->id; 
        $this->nombre = $nombre;
        $this->descripcion = $descripcion;
        $this->estado = $estado;
        $this->idDerivado = $idDerivado;
    }

   
    // Getters
    public function getId(): int 
    {
        return $this->id;
    }
    public function getNombre(): string
    {
        return $this->nombre;
    }
    public function getDescripcion(): string 
    {
        return $this->descripcion;
    }
    public function getEstado(): bool 
    {
        return $this->estado;
    }
    public function getIdDerivado(): int 
    {
        return $this->idDerivado;
    }


    // Setters
    public function setId(int $id): void
    {
        $this->id = $id;
    }
    public function setNombre(string $nombre): void
    {
        $this->nombre = $nombre;
    }
    public function setDescripcion(?string $descripcion): void 
    {
        $this->descripcion = $descripcion;
    }
    public function setEstado(bool $estado): void 
    {
        $this->estado = $estado;
    }
    public function setIdDerivado(int $idDerivado): void 
    {
        $this->idDerivado = $idDerivado;
    }
}