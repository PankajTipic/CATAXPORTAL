<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('user_guidelines')) {
            Schema::create('user_guidelines', function (Blueprint $table) {
                $table->id();
                $table->string('title', 255)->default('TIQTAX – User Guidance & Tax Filing Guide');
                $table->string('subtitle', 500)->nullable();
                $table->json('sections'); // Array of { id, title, content, category, icon }
                $table->json('checklist')->nullable(); // Array of checklist items
                $table->text('reminder')->nullable();
                $table->string('pdf_path', 500)->nullable();
                $table->string('pdf_original_name', 255)->nullable();
                $table->string('pdf_url', 500)->nullable();
                $table->boolean('is_active')->default(true);
                $table->string('version', 20)->default('1.0');
                $table->foreignId('updated_by_user_id')->nullable()->constrained('users')->nullOnDelete();
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('user_guidelines');
    }
};

