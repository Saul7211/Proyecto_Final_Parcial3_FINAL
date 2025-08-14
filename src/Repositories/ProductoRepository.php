<?php
declare(strict_types=1);

namespace App\Repositories;

use App\Interfaces\RepositoryInterface;
use App\Config\Database;
use PDO;
use App\Entities\Producto;
use InvalidArgumentException;
use Throwable;

class ProductoRepository implements RepositoryInterface
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    /**
     * @return array<int, array<string,mixed>>
     */
    public function findAll(): array
    {
        return $this->db->query('SELECT * FROM producto')->fetchAll(PDO::FETCH_ASSOC);
    }

    /**
     * @param int $id
     * @return object|null
     */
    public function findById(int $id): ?object
    {
        $st = $this->db->prepare('SELECT * FROM producto WHERE id = ?');
        $st->execute([$id]);
        $st->setFetchMode(PDO::FETCH_CLASS | PDO::FETCH_PROPS_LATE, 'App\Entities\Producto');
        $producto = $st->fetch();
        return $producto ?: null;
    }

    /**
     * @param object $entity
     * @return bool
     */
    public function create(object $entity): bool
    {
        if (!($entity instanceof Producto)) {
            throw new InvalidArgumentException('Entidad no compatible con Producto');
        }

        $sql = 'INSERT INTO producto(nombre, descripcion, precio_unitario, stock, categoria_id, tipo)
                VALUES(:n, :d, :pr, :s, :c, :t)';
        
        $stmt = $this->db->prepare($sql);
        
        return $stmt->execute([
            ':n' => $entity->getNombre(), 
            ':d' => $entity->getDescripcion(), 
            ':pr' => $entity->getPrecioUnitario(),
            ':s' => $entity->getStock(), 
            ':c' => $entity->getIdCategoria(), 
            ':t' => $entity->getTipoProducto()
        ]);
    }

    /**
     * @param object $entity
     * @return bool
     */
    public function update(object $entity): bool
    {
        if (!($entity instanceof Producto)) {
            throw new InvalidArgumentException('Entidad no compatible con Producto');
        }
        if (empty($entity->getId())) {
            throw new InvalidArgumentException('El ID del producto es requerido para actualizar');
        }

        $sql = 'UPDATE producto SET nombre = :n, descripcion = :d,
                precio_unitario = :pr, stock = :s, categoria_id = :c, tipo = :t WHERE id = :id';
        
        $stmt = $this->db->prepare($sql);
        
        return $stmt->execute([
            ':n' => $entity->getNombre(), 
            ':d' => $entity->getDescripcion(), 
            ':pr' => $entity->getPrecioUnitario(),
            ':s' => $entity->getStock(), 
            ':c' => $entity->getIdCategoria(), 
            ':t' => $entity->getTipoProducto(), 
            ':id' => $entity->getId()
        ]);
    }

    /**
     * @param int $id
     * @return bool
     */
    public function delete(int $id): bool
    {
        return $this->db->prepare('DELETE FROM producto WHERE id = ?')->execute([$id]);
    }

    public function descontarStock(int $idProducto, int $cant): void
    {
        $this->db->prepare('CALL sp_descontar_stock(:p, :c)')->execute([
            ':p' => $idProducto,
            ':c' => $cant
        ]);
    }
}