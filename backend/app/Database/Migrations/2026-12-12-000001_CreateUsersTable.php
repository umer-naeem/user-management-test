<?php

declare(strict_types=1);

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

/**
 * Creates the `users` table (the "USER" entity of the test spec).
 */
final class CreateUsersTable extends Migration
{
    public function up(): void
    {
        $this->forge->addField([
            'id' => [
                'type'           => 'INT',
                'constraint'     => 11,
                'unsigned'       => true,
                'auto_increment' => true,
            ],
            'first_name' => [
                'type'       => 'VARCHAR',
                'constraint' => 100,
            ],
            'last_name' => [
                'type'       => 'VARCHAR',
                'constraint' => 100,
            ],
            'email' => [
                'type'       => 'VARCHAR',
                'constraint' => 255,
            ],
            // Kept as VARCHAR + an `in_list` validation rule rather than a DB ENUM:
            // adding a value later is a code change, not an ALTER TABLE.
            'gender' => [
                'type'       => 'VARCHAR',
                'constraint' => 20,
            ],
            'telephone' => [
                'type'       => 'VARCHAR',
                'constraint' => 30,
                'null'       => true,
            ],
            'age' => [
                'type'       => 'TINYINT',
                'constraint' => 3,
                'unsigned'   => true,
            ],
            'created_at' => [
                'type' => 'DATETIME',
                'null' => true,
            ],
            'updated_at' => [
                'type' => 'DATETIME',
                'null' => true,
            ],
        ]);

        $this->forge->addPrimaryKey('id');
        // The unique index is the real guarantee; the is_unique validation rule
        // only gives a friendly 422 message before hitting it.
        $this->forge->addUniqueKey('email', 'users_email_unique');
        $this->forge->addKey(['last_name', 'first_name'], false, false, 'users_name_index');

        // No ENGINE attribute: InnoDB is the MySQL 8 default, and leaving it out keeps
        // the migration portable to SQLite, which the test suite uses.
        $this->forge->createTable('users', true);
    }

    public function down(): void
    {
        $this->forge->dropTable('users', true);
    }
}
