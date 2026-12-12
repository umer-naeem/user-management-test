<?php

declare(strict_types=1);

namespace App\Models;

use CodeIgniter\Model;

/**
 * Persistence for the users table (Query Builder under the hood).
 *
 * Validation is intentionally NOT defined here: it lives in App\Validation\UserRules
 * and is applied by App\Services\UserService, so the same rules are reused by the
 * HTTP layer, CLI commands or scheduled jobs.
 */
final class UserModel extends Model
{
    protected $table         = 'users';
    protected $primaryKey    = 'id';
    protected $returnType    = 'array';
    protected $useAutoIncrement = true;
    protected $useTimestamps = true;
    protected $dateFormat    = 'datetime';

    protected $allowedFields = [
        'first_name',
        'last_name',
        'email',
        'gender',
        'telephone',
        'age',
    ];

    protected array $casts = [
        'id'  => 'int',
        'age' => 'int',
    ];
}
