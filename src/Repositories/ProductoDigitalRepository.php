<?php
declare(strict_types=1);

namespace App\Repositories;

use App\Interfaces\RepositoryInterface;
use App\Config\Database;
use App\Entities\ProductoDigital;
use PDO;
use InvalidArgumentException; 

class ProductoDigitalRepository implements RepositoryInterface
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    public function create(object $entity): bool
    {
        if (!$entity instanceof ProductoDigital) {
            throw new InvalidArgumentException('Entity must be an instance of ProductoDigital');
        }

        // 1. Insertar en la tabla 'producto' (datos generales del producto)
        $sqlProducto = "INSERT INTO producto (nombre, descripcion, precio_unitario, stock, id_categoria, tipo_producto) 
                        VALUES (:nombre, :descripcion, :precio_unitario, :stock, :id_categoria, :tipo_producto)";
        $stmtProducto = $this->db->prepare($sqlProducto);

        $insertedProducto = $stmtProducto->execute([
            ':nombre' => $entity->getNombre(),
            ':descripcion' => $entity->getDescripcion(),
            ':precio_unitario' => $entity->getPrecioUnitario(),
            ':stock' => $entity->getStock(),
            ':id_categoria' => $entity->getIdCategoria(),
            ':tipo_producto' => 'DIGITAL' 
        ]);

        if (!$insertedProducto) {
            return false;
        }


        $idProducto = (int)$this->db->lastInsertId();
        $entity->setId($idProducto); 

        $sqlDigital = "INSERT INTO producto_digital (id_producto, url_descarga, licencia) 
                       VALUES (:id_producto, :url_descarga, :licencia)";
        $stmtDigital = $this->db->prepare($sqlDigital);

        return $stmtDigital->execute([
            ':id_producto' => $idProducto,
            ':url_descarga' => $entity->getUrlDescarga(),
            ':licencia' => $entity->getLicencia()
        ]);
    }

    public function findById(int $id): ?ProductoDigital
    {
  
        $sql = "SELECT 
                    p.id, p.nombre, p.descripcion, p.precio_unitario, p.stock, p.id_categoria, p.tipo_producto,
                    pd.url_descarga, pd.licencia
                FROM 
                    producto AS p
                JOIN 
                    producto_digital AS pd ON p.id = pd.id_producto
                WHERE p.id = :id";

        $stmt = $this->db->prepare($sql);
        $stmt->execute([':id' => $id]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC); 

        return $row ? $this->hydrate($row) : null;
    }

    public function update(object $entity): bool
    {
        if (!$entity instanceof ProductoDigital) {
            throw new InvalidArgumentException('Entity must be an instance of ProductoDigital');
        }

        $sqlProducto = "UPDATE producto SET 
                            nombre = :nombre,
                            descripcion = :descripcion,
                            precio_unitario = :precio_unitario,
                            stock = :stock,
                            id_categoria = :id_categoria
                        WHERE id = :id";
        $stmtProducto = $this->db->prepare($sqlProducto);

        $updatedProducto = $stmtProducto->execute([
            ':nombre' => $entity->getNombre(),
            ':descripcion' => $entity->getDescripcion(),
            ':precio_unitario' => $entity->getPrecioUnitario(),
            ':stock' => $entity->getStock(),
            ':id_categoria' => $entity->getIdCategoria(),
            ':id' => $entity->getId()
        ]);

  
        $sqlDigital = "UPDATE producto_digital SET 
                           url_descarga = :url_descarga,
                           licencia = :licencia
                       WHERE id_producto = :id_producto";
        $stmtDigital = $this->db->prepare($sqlDigital);
        
        $updatedDigital = $stmtDigital->execute([
            ':url_descarga' => $entity->getUrlDescarga(),
            ':licencia' => $entity->getLicencia(),
            ':id_producto' => $entity->getId() 
        ]);
        
        return $updatedProducto && $updatedDigital;
    }

    public function delete(int $id): bool
    {
        $sqlDigital = "DELETE FROM producto_digital WHERE id_producto = :id_producto";
        $stmtDigital = $this->db->prepare($sqlDigital);
        $deletedDigital = $stmtDigital->execute([':id_producto' => $id]);


        $sqlProducto = "DELETE FROM producto WHERE id = :id";
        $stmtProducto = $this->db->prepare($sqlProducto);
        $deletedProducto = $stmtProducto->execute([':id' => $id]);

        return $deletedDigital && $deletedProducto;
    }

    public function findAll(): array
    {
        
        $sql = "SELECT 
                    p.id, p.nombre, p.descripcion, p.precio_unitario, p.stock, p.id_categoria, p.tipo_producto,
                    pd.url_descarga, pd.licencia
                FROM 
                    producto AS p 
                JOIN 
                    producto_digital AS pd ON p.id = pd.id_producto
                WHERE p.tipo_producto = 'DIGITAL'"; 
        $stmt = $this->db->query($sql);
        
        return array_map([$this, 'hydrate'], $stmt->fetchAll(PDO::FETCH_ASSOC));
    }

    private function hydrate(array $row): ProductoDigital
    {
    
        return new ProductoDigital(
            (string) ($row['nombre'] ?? ''),
            (string) ($row['descripcion'] ?? ''),
            (float) ($row['precio_unitario'] ?? 0.0), 
            (int) ($row['stock'] ?? 0),
            (int) ($row['id_categoria'] ?? 0),
            (string) ($row['url_descarga'] ?? ''),
            (string) ($row['licencia'] ?? ''),
            (int) ($row['id'] ?? 0)
        );
    }
}
