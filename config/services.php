<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Mailgun, Postmark, AWS and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    'ais' => [
        // 'mock' for demo/dev, 'real' / 'finhub' for Finhub AIS API
        'provider' => env('AIS_PROVIDER', 'finhub'),
        'base_url' => env('AIS_API_BASE_URL', 'https://api-tejas-stage.finhub.habilelabs.io/v1'),
        'api_key' => env('AIS_API_KEY'),
        'api_secret' => env('AIS_API_SECRET'),
        'client_id' => env('AIS_CLIENT_ID'),
    ],

    'razorpay' => [
        'key_id' => env('RAZORPAY_KEY_ID', env('PAYMENT_GATEWAY_KEY', 'rzp_test_QOHcXj0D8froB9')),
        'key_secret' => env('RAZORPAY_KEY_SECRET', env('PAYMENT_GATEWAY_SECRET', 'jmyMrNpw3E4mhYKoAKVaKWGq')),
    ],

    'tax_data' => [
        'provider' => env('TAX_DATA_PROVIDER', 'mock'),
        'base_url' => env('TAX_DATA_API_BASE_URL', 'https://api.taxprovider.in/v1'),
        'api_key' => env('TAX_DATA_API_KEY', ''),
        'timeout' => env('TAX_DATA_API_TIMEOUT', 15),
    ],

];
