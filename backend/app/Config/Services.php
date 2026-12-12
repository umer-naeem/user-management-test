<?php

namespace Config;

use App\Models\UserModel;
use App\Services\UserService;
use CodeIgniter\Config\BaseService;

/**
 * Services Configuration file.
 *
 * Application services are wired here (a lightweight DI container), so classes
 * receive their dependencies instead of creating them, and tests can replace
 * them with Services::injectMock().
 */
class Services extends BaseService
{
    public static function userService(bool $getShared = true): UserService
    {
        if ($getShared) {
            return static::getSharedInstance('userService');
        }

        return new UserService(
            model(UserModel::class),
            static fn () => static::validation(null, false),
        );
    }
}
