<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\User;
Request::setUserResolver(function() { return User::where('role','EMPLOYER')->first(); });

$res = app(\App\Http\Controllers\Web\EmployerController::class)->applicants(request(), app(\App\Services\AIService::class));
echo "OK\n";
