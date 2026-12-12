<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Database\Seeds\UserSeeder;
use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\DatabaseTestTrait;
use CodeIgniter\Test\FeatureTestTrait;

/**
 * Integration tests for the USER REST API: real routing, controller, service,
 * validation and database (SQLite in-memory, migrated and seeded per test).
 *
 * @internal
 */
final class UsersApiTest extends CIUnitTestCase
{
    use DatabaseTestTrait;
    use FeatureTestTrait;

    protected $migrate     = true;
    protected $migrateOnce = false;
    protected $refresh     = true;
    protected $namespace   = 'App';
    protected $seed        = UserSeeder::class;

    /**
     * @return array<string, mixed>
     */
    private function validPayload(array $overrides = []): array
    {
        return array_merge([
            'first_name' => 'Laura',
            'last_name'  => 'Pérez',
            'email'      => 'laura.perez@example.com',
            'gender'     => 'female',
            'telephone'  => '+57 300 000 0000',
            'age'        => 34,
        ], $overrides);
    }

    /**
     * @return array<string, mixed>
     */
    private function json(\CodeIgniter\Test\TestResponse $response): array
    {
        return json_decode($response->getJSON(), true, 512, JSON_THROW_ON_ERROR);
    }

    public function testListReturnsSeededUsers(): void
    {
        $result = $this->get('users');

        $result->assertStatus(200);
        $body = $this->json($result);
        $this->assertCount(12, $body['data']);
        $this->assertSame('ana.garcia@example.com', $body['data'][0]['email']);
        $this->assertIsInt($body['data'][0]['age']);
    }

    public function testShowReturnsUserOr404(): void
    {
        $result = $this->get('users/1');
        $result->assertStatus(200);
        $result->assertJSONFragment(['data' => ['id' => 1, 'first_name' => 'Ana']]);

        $this->get('users/9999')->assertStatus(404);
    }

    public function testCreatePersistsUserAndReturns201(): void
    {
        $result = $this->withBodyFormat('json')->post('users', $this->validPayload([
            'email' => '  Laura.Perez@Example.COM ',
        ]));

        $result->assertStatus(201);
        $result->assertHeader('Location');
        $body = $this->json($result);
        $this->assertSame('laura.perez@example.com', $body['data']['email'], 'email is trimmed and lower-cased');
        $this->assertSame(34, $body['data']['age']);

        $this->seeInDatabase('users', ['email' => 'laura.perez@example.com', 'last_name' => 'Pérez']);
    }

    public function testCreateWithMissingAndInvalidFieldsReturns422(): void
    {
        $result = $this->withBodyFormat('json')->post('users', [
            'email'  => 'not-an-email',
            'gender' => 'unknown',
            'age'    => 0,
        ]);

        $result->assertStatus(422);
        $errors = $this->json($result)['errors'];
        $this->assertArrayHasKey('first_name', $errors);
        $this->assertArrayHasKey('last_name', $errors);
        $this->assertArrayHasKey('email', $errors);
        $this->assertArrayHasKey('gender', $errors);
        $this->assertArrayHasKey('age', $errors);
        $this->assertArrayNotHasKey('telephone', $errors, 'telephone is optional');

        $this->seeNumRecords(12, 'users', []);
    }

    public function testCreateWithDuplicateEmailReturns422(): void
    {
        $result = $this->withBodyFormat('json')->post('users', $this->validPayload([
            'email' => 'ANA.GARCIA@example.com', // seeded, different case
        ]));

        $result->assertStatus(422);
        $this->assertSame('This email is already registered.', $this->json($result)['errors']['email']);
    }

    public function testUpdateReplacesUserAndAllowsKeepingOwnEmail(): void
    {
        $result = $this->withBodyFormat('json')->put('users/1', $this->validPayload([
            'email'     => 'ana.garcia@example.com', // its own email: must not count as duplicate
            'telephone' => '',
            'age'       => 30,
        ]));

        $result->assertStatus(200);
        $this->seeInDatabase('users', ['id' => 1, 'first_name' => 'Laura', 'age' => 30, 'telephone' => null]);
    }

    public function testUpdateToAnotherUsersEmailReturns422(): void
    {
        $result = $this->withBodyFormat('json')
            ->put('users/1', $this->validPayload(['email' => 'carlos.rodriguez@example.com']));
        $result->assertStatus(422);

        $this->seeInDatabase('users', ['id' => 1, 'email' => 'ana.garcia@example.com']);
    }

    public function testUpdateMissingUserReturns404(): void
    {
        $this->withBodyFormat('json')->put('users/9999', $this->validPayload())->assertStatus(404);
    }

    public function testDeleteReturns204ThenSubsequentDeleteReturns404(): void
    {
        $this->delete('users/2')->assertStatus(204);
        $this->dontSeeInDatabase('users', ['id' => 2]);

        $this->delete('users/2')->assertStatus(404);
    }

    public function testCorsPreflightAllowsTheFrontendOrigin(): void
    {
        $result = $this->withHeaders([
            'Origin'                         => 'http://localhost:5173',
            'Access-Control-Request-Method'  => 'PUT',
            'Access-Control-Request-Headers' => 'content-type',
        ])->options('users/1');

        $result->assertStatus(204);
        $result->assertHeader('Access-Control-Allow-Origin', 'http://localhost:5173');
    }
}
