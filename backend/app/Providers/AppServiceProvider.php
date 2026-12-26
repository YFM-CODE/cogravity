<?php

namespace App\Providers;

use App\Interfaces\AgenAiInterface;
use App\Services\AgenAiService;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->bind(AgenAiInterface::class, AgenAiService::class);
    }

    public function boot(): void
    {
        Carbon::setLocale('id');
        Model::preventLazyLoading(! $this->app->isProduction());
    }
}
