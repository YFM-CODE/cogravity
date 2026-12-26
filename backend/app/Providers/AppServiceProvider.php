<?php

namespace App\Providers;

use App\Http\Handlers\ChatAgenHandler;
use App\Interfaces\AgenAiInterface;
use App\Interfaces\ChatAgenHandlerInterface;
use App\Interfaces\DrafPersetujuanAgenInterface;
use App\Interfaces\PesanObrolanAgenInterface;
use App\Interfaces\SesiObrolanAgenInterface;
use App\Repositories\DrafPersetujuanAgenRepository;
use App\Repositories\PesanObrolanAgenRepository;
use App\Repositories\SesiObrolanAgenRepository;
use App\Services\AgenAiService;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->bind(AgenAiInterface::class, AgenAiService::class);
        $this->app->bind(SesiObrolanAgenInterface::class, SesiObrolanAgenRepository::class);
        $this->app->bind(PesanObrolanAgenInterface::class, PesanObrolanAgenRepository::class);
        $this->app->bind(DrafPersetujuanAgenInterface::class, DrafPersetujuanAgenRepository::class);
        $this->app->bind(ChatAgenHandlerInterface::class, ChatAgenHandler::class);
    }

    public function boot(): void
    {
        Carbon::setLocale('id');
        Model::preventLazyLoading(! $this->app->isProduction());
    }
}
