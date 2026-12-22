<?php

namespace App\Services\AIS;

class AISProviderFactory
{
    public static function make(): AISProviderInterface
    {
        return match (config('services.ais.provider', 'finhub')) {
            'real', 'finhub' => new RealAISProvider(),
            default => new MockAISProvider(),
        };
    }
}
