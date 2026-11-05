<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('app_notifications')) {
            Schema::table('app_notifications', function (Blueprint $table) {
                if (!Schema::hasColumn('app_notifications', 'track')) {
                    $table->string('track', 30)->default('both')->after('category'); // 'self', 'hire_ca', 'both'
                    $table->index(['user_id', 'track']);
                }
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('app_notifications')) {
            Schema::table('app_notifications', function (Blueprint $table) {
                if (Schema::hasColumn('app_notifications', 'track')) {
                    $table->dropColumn('track');
                }
            });
        }
    }
};

