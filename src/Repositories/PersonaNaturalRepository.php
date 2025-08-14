<?php
declare(strict_types=1);

namespace App\Repositories;
use InvalidArgumentException;

use App\Interfaces\RepositoryInterface;
use App\Config\Database;
use App\Entities\PersonaNatural;
use PDO;

class PersonaNaturalRepository implements RepositoryInterface
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    public function create(object $entity): bool
    {
        if (!$entity instanceof PersonaNatural) {
            throw new InvalidArgumentException('Entity must be an instance of PersonaNatural');
        }



        $sql = "INSERT INTO persona_natural (id_cliente, nombres, apellidos, cedula) 
                VALUES (:id_cliente, :nombres, :apellidos, :cedula)";
        $stmt = $this->db->prepare($sql);

        return $stmt->execute([
            ':id_cliente' => $entity->getId(), 
            ':nombres' => $entity->getNombre(),
            ':apellidos' => $entity->getApellido(),
            ':cedula' => $entity->getCedula()
        ]);
    }

    public function findById(int $id): ?PersonaNatural 
    {
        $sql = "SELECT 
                    c.id, c.email, c.telefono, c.direccion, c.tipo_cliente,
                    pn.nombres, pn.apellidos, pn.cedula
                FROM 
                    cliente AS c
                JOIN 
                    persona_natural AS pn ON c.id = pn.id_cliente
                WHERE c.id = :id_cliente"; 
        $stmt = $this->db->prepare($sql);
        $stmt->execute([':id_cliente' => $id]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        return $row ? $this->hydrate($row) : null;
    }

    public function update(object $entity): bool
    {
        if (!$entity instanceof PersonaNatural) {
            throw new InvalidArgumentException('Entity must be an instance of PersonaNatural');
        }

        // 1. Actualizar la tabla 'cliente'
        $sqlCliente = "UPDATE cliente SET 
                        email = :email,
                        telefono = :telefono,
                        direccion = :direccion,
                        tipo_cliente = :tipo_cliente
                       WHERE id = :id";
        $stmtCliente = $this->db->prepare($sqlCliente);
        $updatedCliente = $stmtCliente->execute([
            ':email' => $entity->getEmail(),
            ':telefono' => $entity->getTelefono(),
            ':direccion' => $entity->getDireccion(),
            ':tipo_cliente' => $entity->getTipoCliente(),
            ':id' => $entity->getId()
        ]);

        // 2. Actualizar la tabla 'persona_natural'
        $sqlNatural = "UPDATE persona_natural SET 
                       nombres = :nombres,
                       apellidos = :apellidos,
                       cedula = :cedula
                       WHERE id_cliente = :id_cliente";
        $stmtNatural = $this->db->prepare($sqlNatural);
        $updatedNatural = $stmtNatural->execute([
            ':nombres' => $entity->getNombre(),
            ':apellidos' => $entity->getApellido(),
            ':cedula' => $entity->getCedula(),
            ':id_cliente' => $entity->getId()
        ]);
        
        return $updatedCliente && $updatedNatural;
    }

    public function delete(int $id): bool
    {
       
        $sqlNatural = "DELETE FROM persona_natural WHERE id_cliente = :id_cliente";
        $stmtNatural = $this->db->prepare($sqlNatural);
        $deletedNatural = $stmtNatural->execute([':id_cliente' => $id]);

        
        $sqlCliente = "DELETE FROM cliente WHERE id = :id";
        $stmtCliente = $this->db->prepare($sqlCliente);
        $deletedCliente = $stmtCliente->execute([':id' => $id]);

        return $deletedNatural && $deletedCliente;
    }

    public function findAll(): array
    {
        
        $sql = "SELECT 
                    c.id, c.email, c.telefono, c.direccion, c.tipo_cliente,
                    pn.nombres, pn.apellidos, pn.cedula
                FROM 
                    cliente AS c 
                JOIN 
                    persona_natural AS pn ON c.id = pn.id_cliente";
        $stmt = $this->db->query($sql);
        
        return array_map([$this, 'hydrate'], $stmt->fetchAll(PDO::FETCH_ASSOC));
    }

    private function hydrate(array $row): PersonaNatural
    {
       
        return new PersonaNatural(
            (string) ($row['email'] ?? ''),       
            (string) ($row['telefono'] ?? ''),     
            (string) ($row['direccion'] ?? ''),    
            (string) ($row['tipo_cliente'] ?? ''), 
            (string) ($row['nombres'] ?? ''),      
            (string) ($row['apellidos'] ?? ''),    
            (string) ($row['cedula'] ?? ''),      

        );
    }
}
