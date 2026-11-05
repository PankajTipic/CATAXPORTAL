<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('documents')) {
            Schema::table('documents', function (Blueprint $table) {
                // Change type from enum to string for flexibility
                $table->string('type', 50)->default('other')->change();

                if (!Schema::hasColumn('documents', 'title')) {
                    $table->string('title')->nullable()->after('type');
                }
                if (!Schema::hasColumn('documents', 'source')) {
                    $table->string('source', 40)->default('self_filing')->after('title'); // self_filing, hire_ca, vault_direct
                }
                if (!Schema::hasColumn('documents', 'tags')) {
                    $table->json('tags')->nullable()->after('parsed_data');
                }
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('documents')) {
            Schema::table('documents', function (Blueprint $table) {
                if (Schema::hasColumn('documents', 'title')) {
                    $table->dropColumn('title');
                }
                if (Schema::hasColumn('documents', 'source')) {
                    $table->dropColumn('source');
                }
                if (Schema::hasColumn('documents', 'tags')) {
                    $table->dropColumn('tags');
                }
            });
        }
    }
};

