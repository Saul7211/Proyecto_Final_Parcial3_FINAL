<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Entities\Usuario;
use App\Repositories\UsuarioRepository;
use Exception;

class UsuarioController
{
    private UsuarioRepository $repository;


    public function __construct()
    {
        $this->repository = new UsuarioRepository();
    }

    /**
     * Maneja las peticiones HTTP y llama al método del controlador correspondiente.
     * @param string $method
     * @return void
     */
    public function handle(string $method): void
    {
     header('Content-Type: application/json');
    $method = $_SERVER['REQUEST_METHOD'];
        switch ($method) {
            case 'GET':
                // Si se recibe un ID, se llama a show(), sino a index()
                if (isset($_GET['id'])) {
                    $response = $this->show((int)$_GET['id']);
                } else {
                    $response = $this->index();
                }
                break;
            case 'POST':
                $data = json_decode(file_get_contents('php://input'), true);
                $response = $this->create($data);
                break;
            case 'PUT':
                if (!isset($_GET['id'])) {
                    throw new Exception("ID no proporcionado para la actualización.");
                }
                $data = json_decode(file_get_contents('php://input'), true);
                $response = $this->update((int)$_GET['id'], $data);
                break;
            case 'DELETE':
                if (!isset($_GET['id'])) {
                    throw new Exception("ID no proporcionado para la eliminación.");
                }
                $response = $this->delete((int)$_GET['id']);
                break;
            default:
                throw new Exception("Método HTTP no soportado.");
        }
        
        // Configura la cabecera y envía la respuesta JSON
        header('Content-Type: application/json');
        echo json_encode($response);
    }

    /**
     * @return array 
     */
    public function index(): array
    {
        return $this->repository->findAll();
    }

    /**
     * Obtiene un usuario por su ID.
     * @param int $id 
     * @return Usuario|null 
     */
    public function show(int $id): ?object
    {
        return $this->repository->findById($id);
    }

    /**
     * Crea un nuevo usuario.
     * @param array $data 
     * @return bool 
     * @throws Exception 
     */
    public function create(array $data): bool
    {
        if (!isset($data['username']) || !isset($data['password'])) {
            throw new Exception("Datos de usuario incompletos.");
        }

        $passwordHash = password_hash($data['password'], PASSWORD_DEFAULT);

        $nuevoUsuario = new Usuario($data['username'], $passwordHash,  true);

        return $this->repository->update($nuevoUsuario);
    }

    /**
     * Actualiza un usuario existente.
     * @param int $id 
     * @param array $data 
     * @return bool 
     * @throws Exception 
     */
    public function update(int $id, array $data): bool
    {
        $usuario = $this->repository->findById($id);

        if (!$usuario) {
            throw new Exception("Usuario no encontrado.");
        }

        if (isset($data['username'])) {
            $usuario->setUsername($data['username']);
        }
        
        if (isset($data['estado'])) {
            $usuario->setEstado($data['estado']);
        }

        return $this->repository->update($usuario);
    }

    /**
     * Elimina un usuario por su ID.
     * @param int $id .
     * @return bool 
     */
    public function delete(int $id): bool
    {
        return $this->repository->delete($id);
    }
}