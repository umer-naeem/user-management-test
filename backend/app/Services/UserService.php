<?php

declare(strict_types=1);

namespace App\Services;

use App\Exceptions\UserNotFoundException;
use App\Exceptions\ValidationFailedException;
use App\Models\UserModel;
use App\Validation\UserRules;
use CodeIgniter\Database\Exceptions\DatabaseException;
use CodeIgniter\Validation\ValidationInterface;
use Closure;

/**
 * Business logic for users. Knows nothing about HTTP (no request/response objects),
 * so it can be reused from controllers, Spark commands or scheduled jobs.
 *
 * Dependencies are injected (see Config\Services::userService()) so tests can swap them.
 */
class UserService
{
    /**
     * @param Closure(): ValidationInterface $validatorFactory returns a fresh validator per call,
     *                                                         so rules/errors never leak between calls
     */
    public function __construct(
        private readonly UserModel $users,
        private readonly Closure $validatorFactory,
    ) {
    }

    /**
     * @return list<array<string, mixed>>
     */
    public function list(): array
    {
        return $this->users->orderBy('id', 'ASC')->findAll();
    }

    /**
     * @return array<string, mixed>
     *
     * @throws UserNotFoundException
     */
    public function get(int $id): array
    {
        return $this->users->find($id) ?? throw new UserNotFoundException($id);
    }

    /**
     * @param array<string, mixed> $input
     *
     * @return array<string, mixed> the created user
     *
     * @throws ValidationFailedException
     */
    public function create(array $input): array
    {
        $data = $this->validate($input);

        $id = $this->persist(fn (): int|string|false => $this->users->insert($data, true));

        return $this->get((int) $id);
    }

    /**
     * Full replacement (PUT semantics): every required field must be present.
     *
     * @param array<string, mixed> $input
     *
     * @return array<string, mixed> the updated user
     *
     * @throws UserNotFoundException
     * @throws ValidationFailedException
     */
    public function update(int $id, array $input): array
    {
        $this->assertExists($id); // 404 before 422: no point validating against a missing record

        $data = $this->validate($input, $id);

        $this->persist(fn (): bool => $this->users->update($id, $data));

        return $this->get($id);
    }

    /**
     * @throws UserNotFoundException
     */
    public function delete(int $id): void
    {
        $this->assertExists($id);
        $this->users->delete($id);
    }

    /**
     * @throws UserNotFoundException
     */
    private function assertExists(int $id): void
    {
        $this->get($id);
    }

    /**
     * Normalises input, validates it and returns only the persisted fields.
     *
     * @param array<string, mixed> $input
     *
     * @return array<string, mixed>
     *
     * @throws ValidationFailedException
     */
    private function validate(array $input, ?int $ignoreId = null): array
    {
        $data = $this->normalise($input);

        $validation = ($this->validatorFactory)();
        $validation->setRules(UserRules::rules($ignoreId));

        if (! $validation->run($data)) {
            throw new ValidationFailedException($validation->getErrors());
        }

        $data['age'] = (int) $data['age'];

        return $data;
    }

    /**
     * Keeps only known fields, trims strings, lower-cases email/gender and
     * turns an empty telephone into null.
     *
     * @param array<string, mixed> $input
     *
     * @return array<string, mixed>
     */
    private function normalise(array $input): array
    {
        $data = [];

        foreach (UserRules::fields() as $field) {
            $value        = $input[$field] ?? null;
            $data[$field] = is_string($value) ? trim($value) : $value;
        }

        foreach (['email', 'gender'] as $field) {
            if (is_string($data[$field])) {
                $data[$field] = strtolower($data[$field]);
            }
        }

        if ($data['telephone'] === '') {
            $data['telephone'] = null;
        }

        return $data;
    }

    /**
     * Runs a write. Two concurrent requests can both pass is_unique; the DB unique
     * index then rejects the second one, which is reported as the same 422.
     *
     * @template T
     *
     * @param Closure(): T $write
     *
     * @return T
     *
     * @throws ValidationFailedException
     */
    private function persist(Closure $write): mixed
    {
        try {
            return $write();
        } catch (DatabaseException $e) {
            if ($this->isDuplicateKey($e)) {
                throw new ValidationFailedException(['email' => UserRules::DUPLICATE_EMAIL_MESSAGE]);
            }

            throw $e;
        }
    }

    private function isDuplicateKey(DatabaseException $e): bool
    {
        // MySQL: "Duplicate entry ..." (1062); SQLite: "UNIQUE constraint failed ..."
        return str_contains($e->getMessage(), 'Duplicate') || str_contains($e->getMessage(), 'UNIQUE');
    }
}
