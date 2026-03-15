<?php

namespace Database\Seeders;

use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {

        Role::updateOrCreate(['name' => 'admin'], ['name' => 'admin']);
        Role::updateOrCreate(['name' => 'bfp'], ['name' => 'bfp']);
        Role::updateOrCreate(['name' => 'disaster'], ['name' => 'disaster']);
        Role::updateOrCreate(['name' => 'rescue'], ['name' => 'rescue']);
        Role::updateOrCreate(['name' => 'user'], ['name' => 'user']);

        User::updateOrCreate(
            [
                'email' => 'admin@admin.com',
            ],
            [
                'name' => 'Admin',
                'email' => 'admin@admin.com',
                'password' => bcrypt('admin'),
            ]
        )->assignRole('admin');
    }
}
