<?php

declare(strict_types=1);

namespace App\Validation;

/**
 * Single source of truth for the USER fields and their validation rules.
 *
 * Used by UserService, so every entry point (REST controller, CLI command,
 * scheduled job) validates the same way.
 */
final class UserRules
{
    public const GENDERS = ['male', 'female', 'other'];

    public const DUPLICATE_EMAIL_MESSAGE = 'This email is already registered.';

    /**
     * Not instantiable: a static holder for rules and constants.
     */
    private function __construct()
    {
    }

    /**
     * The writable USER fields, derived from the rules so the list exists once.
     *
     * @return list<string>
     */
    public static function fields(): array
    {
        return array_keys(self::rules());
    }

    /**
     * @param int|null $ignoreId When updating, the id whose own email must not count as a duplicate.
     *
     * @return array<string, array{label: string, rules: string, errors?: array<string, string>}>
     */
    public static function rules(?int $ignoreId = null): array
    {
        $unique = $ignoreId === null
            ? 'is_unique[users.email]'
            : "is_unique[users.email,id,{$ignoreId}]";

        return [
            'first_name' => [
                'label' => 'First name',
                'rules' => 'required|string|max_length[100]',
            ],
            'last_name' => [
                'label' => 'Last name',
                'rules' => 'required|string|max_length[100]',
            ],
            'email' => [
                'label'  => 'Email',
                'rules'  => "required|max_length[255]|valid_email|{$unique}",
                'errors' => [
                    'is_unique' => self::DUPLICATE_EMAIL_MESSAGE,
                ],
            ],
            'gender' => [
                'label'  => 'Gender',
                'rules'  => 'required|in_list[' . implode(',', self::GENDERS) . ']',
                'errors' => [
                    'in_list' => 'Gender must be one of: ' . implode(', ', self::GENDERS) . '.',
                ],
            ],
            'telephone' => [
                'label'  => 'Telephone',
                'rules'  => 'permit_empty|max_length[30]|regex_match[/^\+?[0-9\s\-()]{7,30}$/]',
                'errors' => [
                    'regex_match' => 'Telephone may contain digits, spaces, dashes, parentheses and a leading +.',
                ],
            ],
            'age' => [
                'label' => 'Age',
                'rules' => 'required|is_natural_no_zero|less_than_equal_to[120]',
            ],
        ];
    }
}
