<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Exceptions\UserNotFoundException;
use App\Exceptions\ValidationFailedException;
use App\Services\UserService;
use CodeIgniter\API\ResponseTrait;
use CodeIgniter\HTTP\ResponseInterface;
use Closure;
use JsonException;

/**
 * Thin HTTP adapter: read the request, call the service, map the result
 * (or a domain exception) to a JSON response with the right status code.
 */
final class UserController extends BaseController
{
    use ResponseTrait;

    protected $format = 'json';

    private readonly UserService $users;

    public function __construct(?UserService $users = null)
    {
        $this->users = $users ?? service('userService');
    }

    /** GET /users → 200 */
    public function index(): ResponseInterface
    {
        return $this->respondData($this->users->list());
    }

    /** GET /users/{id} → 200 | 404 */
    public function show(int $id): ResponseInterface
    {
        return $this->handle(fn () => $this->respondData($this->users->get($id)));
    }

    /** POST /users → 201 | 422 */
    public function create(): ResponseInterface
    {
        return $this->handle(function (): ResponseInterface {
            $user = $this->users->create($this->input());

            return $this->respondData($user, ResponseInterface::HTTP_CREATED)
                ->setHeader('Location', site_url('users/' . $user['id']));
        });
    }

    /** PUT /users/{id} → 200 | 422 | 404 */
    public function update(int $id): ResponseInterface
    {
        return $this->handle(fn () => $this->respondData($this->users->update($id, $this->input())));
    }

    /** DELETE /users/{id} → 204 | 404 */
    public function delete(int $id): ResponseInterface
    {
        return $this->handle(function () use ($id): ResponseInterface {
            $this->users->delete($id);

            return $this->response->setStatusCode(ResponseInterface::HTTP_NO_CONTENT);
        });
    }

    /**
     * The one place where domain exceptions become HTTP responses.
     *
     * @param Closure(): ResponseInterface $action
     */
    private function handle(Closure $action): ResponseInterface
    {
        try {
            return $action();
        } catch (UserNotFoundException $e) {
            return $this->respond(['message' => $e->getMessage()], ResponseInterface::HTTP_NOT_FOUND);
        } catch (ValidationFailedException $e) {
            return $this->respond(
                ['message' => $e->getMessage(), 'errors' => $e->getErrors()],
                ResponseInterface::HTTP_UNPROCESSABLE_ENTITY,
            );
        }
    }

    /**
     * Every success body uses the same `{ "data": ... }` envelope.
     */
    private function respondData(mixed $data, int $status = ResponseInterface::HTTP_OK): ResponseInterface
    {
        return $this->respond(['data' => $data], $status);
    }

    /**
     * Accepts a JSON body (what the React app sends) and falls back to
     * form-encoded / raw input so the API is easy to hit with curl or Postman.
     *
     * @return array<string, mixed>
     */
    private function input(): array
    {
        if (str_contains($this->request->getHeaderLine('Content-Type'), 'application/json')) {
            try {
                $json = $this->request->getJSON(true);
            } catch (JsonException) {
                $json = null;
            }

            if (is_array($json)) {
                return $json;
            }
        }

        $raw = $this->request->getRawInput();

        return is_array($raw) ? $raw : [];
    }
}
