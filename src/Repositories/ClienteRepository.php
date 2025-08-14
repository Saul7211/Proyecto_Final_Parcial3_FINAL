<?php
declare(strict_types=1);

namespace App\Repositories;

use App\Interfaces\RepositoryInterface;
use App\Config\Database;
use App\Entities\Cliente; 
use App\Entities\PersonaNatural;
use App\Entities\PersonaJuridica;
use PDO;
use Throwable;
use InvalidArgumentException; 

class ClienteRepository implements RepositoryInterface
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    /** @return array<int, array<string,mixed>> */
    public function findAll(): array
    {
        return $this->db
            ->query('SELECT * FROM cliente ORDER BY id')
            ->fetchAll(PDO::FETCH_ASSOC);
    }

    public function findById(int $id): ?object
    {
        $st = $this->db->prepare('SELECT * FROM cliente WHERE id = :id');
        $st->execute([':id' => $id]);
        $rowCli = $st->fetch(PDO::FETCH_ASSOC);

        if (!$rowCli) {
            return null;
        }

        return $rowCli['tipo'] === 'JURIDICA'
            ? $this->hydrateJuridica($rowCli)
            : $this->hydrateNatural($rowCli);
    }

    public function create(object $entity): bool
    {
        if (!($entity instanceof Cliente)) {
            throw new InvalidArgumentException('Entidad no compatible con Cliente');
        }

        try {
            $this->db->beginTransaction();

            $this->db->prepare(
                'INSERT INTO cliente (email, direccion, telefono, tipo)
                VALUES (:e, :d, :t, :tipo)'
            )->execute([
                ':e'    => $entity->getEmail(),
                ':d'    => $entity->getDireccion(),
                ':t'    => $entity->getTelefono(),
                ':tipo' => $entity instanceof PersonaJuridica ? 'JURIDICA' : 'NATURAL'
            ]);

            $id = (int) $this->db->lastInsertId();

            if ($entity instanceof PersonaNatural) {
                $stmt = $this->db->prepare(
                    'INSERT INTO persona_natural
                        (id, nombres, apellidos, cedula)
                    VALUES
                        (:id, :n, :a, :ced)'
                );
                $ok = $stmt->execute([
                    ':id'   => $id,
                    ':ced'  => $entity->getCedula()
                ]);
                if (!$ok) {
                    throw new \RuntimeException('No se pudo insertar persona_natural');
                }
            } else {
                /** @var PersonaJuridica $pj */
                $pj = $entity;

                $stmt = $this->db->prepare(
                    'INSERT INTO persona_juridica
                        (id, razon_social, ruc, representante_legal)
                    VALUES
                        (:id, :rs, :ruc, :rep)'
                );
                $ok = $stmt->execute([
                    ':id'   => $id,
                    ':rs'   => $pj->getRazonSocial(),
                    ':ruc'  => $pj->getRuc(),
                    ':rep'  => $pj->getRepresentanteLegal()
                ]);
                if (!$ok) {
                    throw new \RuntimeException('No se pudo insertar persona_juridica');
                }
            }

            $this->db->commit();
            return true;
        } catch (Throwable $e) {
            $this->db->rollBack();
            throw $e;
        }
    }
    
    public function update(object $entity): bool
    {
        if (!($entity instanceof Cliente)) {
            throw new InvalidArgumentException('Entidad no compatible con Cliente');
        }

        try {
            $this->db->beginTransaction();

   
            $this->db->prepare(
                'UPDATE cliente
                SET email    = :e,
                    direccion = :d,
                    telefono  = :t
                WHERE id = :id'
            )->execute([
                ':e'  => $entity->getEmail(),
                ':d'  => $entity->getDireccion(),
                ':t'  => $entity->getTelefono(),
                ':id' => $entity->getId()
            ]);

            if ($entity instanceof PersonaNatural) {
                $this->db->prepare(
                    'UPDATE persona_natural
                    SET nombres    = :n,
                        apellidos = :a,
                        cedula    = :ced
                    WHERE id = :id'
                )->execute([

                    ':ced' => $entity->getCedula(),
                    ':id'  => $entity->getId()
                ]);
            } else {
                /** @var PersonaJuridica $pj */
                $pj = $entity;

                $this->db->prepare(
                    'UPDATE persona_juridica
                        SET razon_social       = :rs,
                            ruc                = :ruc,
                            representante_legal = :rep
                    WHERE id = :id'
                )->execute([
                    ':rs'  => $pj->getRazonSocial(),
                    ':ruc' => $pj->getRuc(),
                    ':rep' => $pj->getRepresentanteLegal(),
                    ':id'  => $pj->getId()
                ]);
            }
            $this->db->commit();
            return true;
        } catch (Throwable $e) {
            $this->db->rollBack();
            throw $e;
        }
    }
    
    public function delete(int $id): bool
    {
        return $this->db
            ->prepare('DELETE FROM cliente WHERE id = :id')
            ->execute([':id' => $id]);
    }

    private function hydrateNatural(array $cliRow): PersonaNatural
    {
        $stmt = $this->db->prepare('SELECT * FROM persona_natural WHERE id = :id');
        $stmt->execute([':id' => $cliRow['id']]);
        $n = $stmt->fetch(PDO::FETCH_ASSOC);

        return new PersonaNatural(
            $cliRow['id'],
            $cliRow['email'],
            $cliRow['telefono'],
            $cliRow['direccion'],
            $n['nombres'],
            $n['apellidos'],
            $n['cedula']
        );
    }

    private function hydrateJuridica(array $cliRow): PersonaJuridica
    {
        $stmt = $this->db->prepare('SELECT * FROM persona_juridica WHERE id = :id');
        $stmt->execute([':id' => $cliRow['id']]);
        $j = $stmt->fetch(PDO::FETCH_ASSOC);

        return new PersonaJuridica(
            $cliRow['id'],
            $cliRow['email'],
            $cliRow['telefono'],
            $cliRow['direccion'],
            $j['razon_social'],
            $j['ruc'],
            $j['representante_legal']
        );
    }
}
