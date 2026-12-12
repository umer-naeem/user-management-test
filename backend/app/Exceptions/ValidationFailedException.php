<?php

declare(strict_types=1);

namespace App\Exceptions;

use RuntimeException;

/**
 * Thrown by the service layer when input fails validation.
 * Transport-agnostic: the controller maps it to HTTP 422, a CLI command could print it.
 */
final class ValidationFailedException extends RuntimeException
{
    /**
     * @param array<string, string> $errors field => message
     */
    public function __construct(private readonly array $errors)
    {
        parent::__construct('The given data was invalid.');
    }

    /**
     * @return array<string, string>
     */
    public function getErrors(): array
    {
        return $this->errors;
    }
}
