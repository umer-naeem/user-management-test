<?php

use CodeIgniter\Router\RouteCollection;

/** @var RouteCollection $routes */
$routes->get('/', 'Home::index');

/*
 * USER REST API. The `cors` filter answers preflight (OPTIONS) requests and
 * adds the CORS headers so the React app (a different origin) can call it.
 */
$routes->group('', ['filter' => 'cors'], static function (RouteCollection $routes): void {
    $routes->get('users', 'UserController::index');
    $routes->post('users', 'UserController::create');
    $routes->get('users/(:num)', 'UserController::show/$1');
    $routes->put('users/(:num)', 'UserController::update/$1');
    $routes->delete('users/(:num)', 'UserController::delete/$1');

    // Preflight routes: the filter returns the response before these run.
    $routes->options('users', static function (): void {});
    $routes->options('users/(:any)', static function (): void {});
});
