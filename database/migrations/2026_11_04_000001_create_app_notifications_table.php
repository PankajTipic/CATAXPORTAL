<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('app_notifications')) {
            Schema::create('app_notifications', function (Blueprint $table) {
                $table->id();
                $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
                $table->string('type', 40)->default('general'); // deadline, action_required, notice, ca_update, filing_status, compliance
                $table->string('category', 50)->default('general'); // itr_deadline, advance_tax, missing_doc, review_approval, itd_notice, e_verify, refund
                $table->string('title');
                $table->text('message');
                $table->string('action_url')->nullable(); // e.g. /documents, /notices, /agent/hire, /dashboard
                $table->string('action_label', 60)->nullable(); // e.g. "Upload Documents", "Approve Filing"
                $table->enum('priority', ['urgent', 'high', 'normal', 'info'])->default('normal');
                $table->boolean('is_read')->default(false);
                $table->timestamp('read_at')->nullable();
                $table->date('due_date')->nullable(); // deadline for reminders
                $table->boolean('is_dismissed')->default(false);
                $table->json('metadata')->nullable(); // arbitrary context data (din, request_id, etc.)
                $table->timestamps();

                $table->index(['user_id', 'is_read']);
                $table->index(['user_id', 'is_dismissed']);
                $table->index(['user_id', 'priority']);
                $table->index(['due_date']);
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('app_notifications');
    }
};

