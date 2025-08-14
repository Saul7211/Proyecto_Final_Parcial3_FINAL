<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Repositories\ClienteRepository;
use App\Entities\Cliente;
use App\Entities\PersonaNatural;
use App\Entities\PersonaJuridica;
use InvalidArgumentException;

class ClienteController
{
    private ClienteRepository $repo;

    public function __construct()
    {
        $this->repo = new ClienteRepository();
    }

    /**
     * Punto único de entrada (GET, POST, PUT, DELETE)
     */
    public function handle(string $method): void
    {
        header('Content-Type: application/json');

        try {
            switch ($method) {
                /*-------------- READ -------------*/
                case 'GET':
                    $id = isset($_GET['id']) ? (int)$_GET['id'] : null;
                    if ($id) {
                        $cli = $this->repo->findById($id);
                        // El método findById() del repositorio devuelve un objeto, por lo que es necesario
                        // serializarlo correctamente. __serialize() o métodos __get() para acceder a las propiedades.
                        // Asumo que las entidades tienen un método para convertir a array o JSON.
                        echo $cli
                            ? json_encode($cli, JSON_THROW_ON_ERROR)
                            : json_encode(['error' => 'No encontrado'], JSON_THROW_ON_ERROR);
                    } else {
                        echo json_encode(
                            $this->repo->findAll(),
                            JSON_THROW_ON_ERROR
                        );
                    }
                    break;

                /*-------------- CREATE -----------*/
                case 'POST':
                    $data = json_decode(
                        file_get_contents('php://input'),
                        true,
                        512,
                        JSON_THROW_ON_ERROR
                    );

                    // Se crea la entidad sin ID, ya que será autogenerado en la base de datos
                    $cliente = $this->makeEntity($data);
                    
                    // Se utiliza el método create() del repositorio
                    $ok = $this->repo->create($cliente); 

                    http_response_code(201);
                    echo json_encode(['success' => $ok], JSON_THROW_ON_ERROR);
                    break;

                /*-------------- UPDATE -----------*/
                case 'PUT':
                    $id = isset($_GET['id']) ? (int)$_GET['id'] : 0;
                    if (!$id) {
                        http_response_code(400);
                        echo json_encode(['error' => 'id requerido'], JSON_THROW_ON_ERROR);
                        break;
                    }
                    $data = json_decode(
                        file_get_contents('php://input'),
                        true,
                        512,
                        JSON_THROW_ON_ERROR
                    );

                    // Se crea la entidad con el ID para el método update
                    $cliente = $this->makeEntity($data, $id);
                    
                    // Se utiliza el método update() del repositorio
                    $ok = $this->repo->update($cliente);

                    echo json_encode(['success' => $ok], JSON_THROW_ON_ERROR);
                    break;

                /*-------------- DELETE -----------*/
                case 'DELETE':
                    $id = isset($_GET['id']) ? (int)$_GET['id'] : 0;
                    if (!$id) {
                        http_response_code(400);
                        echo json_encode(['error' => 'id requerido'], JSON_THROW_ON_ERROR);
                        break;
                    }
                    $ok = $this->repo->delete($id);
                    echo json_encode(['success' => $ok], JSON_THROW_ON_ERROR);
                    break;

                default:
                    http_response_code(405);
                    echo json_encode(['error' => 'Método no permitido'], JSON_THROW_ON_ERROR);
                    break;
            }
        } catch (\Throwable $e) {
            http_response_code(500);
            echo json_encode(['error' => $e->getMessage()], JSON_THROW_ON_ERROR);
        }
    }

    /**
     * Construye una entidad de cliente (PersonaNatural o PersonaJuridica)
     * a partir de los datos de entrada.
     * @param array $d Los datos del request.
     * @param int $id El ID del cliente (opcional, para actualizaciones).
     * @return Cliente La entidad construida.
     */
    private function makeEntity(array $d, int $id = 0): Cliente
    {
        // Se asume que los constructores de las entidades reciben los parámetros
        // en este orden: (id, email, telefono, direccion, ...)
        if (isset($d['tipo']) && strtoupper($d['tipo']) === 'JURIDICA') {
            return new PersonaJuridica(
                $d['email'] ?? '',
                $d['telefono'] ?? '',
                $d['direccion'] ?? '',
                $d['tipocliente'] ?? '',
                $d['razon_social'] ?? '',
                $d['ruc'] ?? '',
                $d['representante_legal'] ?? ''
            );
        }

        // Tipo de cliente por defecto si no se especifica o no es 'JURIDICA'
        return new PersonaNatural(
            $d['email'] ?? '',
            $d['telefono'] ?? '',
            $d['direccion'] ?? '',
            $d['tipocliente'] ?? '',
            $d['nombres'] ?? '',
            $d['apellidos'] ?? '',
            $d['cedula'] ?? ''
        );
    }
}