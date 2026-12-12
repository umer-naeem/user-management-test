<?php

declare(strict_types=1);

namespace App\Database\Seeds;

use CodeIgniter\Database\Seeder;

/**
 * Seeds 12 deterministic sample users (fixed data, so tests and demos are repeatable).
 * Does nothing if the table already has rows.
 */
final class UserSeeder extends Seeder
{
    public function run(): void
    {
        // Idempotent: safe to run on every deploy without duplicating rows.
        if ($this->db->table('users')->countAllResults() > 0) {
            return;
        }

        $now = date('Y-m-d H:i:s');

        $users = [
            ['Ana', 'García', 'ana.garcia@example.com', 'female', '+57 300 123 4567', 29],
            ['Carlos', 'Rodríguez', 'carlos.rodriguez@example.com', 'male', '+57 310 555 0101', 41],
            ['Valentina', 'López', 'valentina.lopez@example.com', 'female', null, 23],
            ['Santiago', 'Martínez', 'santiago.martinez@example.com', 'male', '+57 315 222 3344', 35],
            ['Camila', 'Hernández', 'camila.hernandez@example.com', 'female', '+57 320 987 6543', 31],
            ['Mateo', 'Gómez', 'mateo.gomez@example.com', 'male', null, 19],
            ['Alex', 'Morgan', 'alex.morgan@example.com', 'other', '+1 (415) 555-0199', 27],
            ['Sofía', 'Díaz', 'sofia.diaz@example.com', 'female', '+57 301 444 5566', 52],
            ['Ahmed', 'Khan', 'ahmed.khan@example.com', 'male', '+92 300 1234567', 33],
            ['Fatima', 'Ali', 'fatima.ali@example.com', 'female', '+92 321 7654321', 26],
            ['Daniel', 'Torres', 'daniel.torres@example.com', 'male', '+57 312 666 7788', 45],
            ['Isabella', 'Ramírez', 'isabella.ramirez@example.com', 'female', null, 38],
        ];

        $rows = array_map(static fn (array $u): array => [
            'first_name' => $u[0],
            'last_name'  => $u[1],
            'email'      => $u[2],
            'gender'     => $u[3],
            'telephone'  => $u[4],
            'age'        => $u[5],
            'created_at' => $now,
            'updated_at' => $now,
        ], $users);

        $this->db->table('users')->insertBatch($rows);
    }
}
