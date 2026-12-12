# Backend — CodeIgniter 4 REST API

See the [root README](../README.md) for setup, the API reference and design decisions.

```bash
composer install
cp .env.example .env
php spark migrate && php spark db:seed UserSeeder
php spark serve --port 8080
composer test
```
