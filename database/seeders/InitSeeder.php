<?php

namespace Database\Seeders;

use App\Models\Admin\Language;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class InitSeeder extends Seeder
{
    /**
     * Run the database seeds.
     *
     * @return void
     */
    public function run()
    {
        //Lista de permisos

        Permission::create(['name' => 'admin']);
        Permission::create(['name' => 'user']);

        //Lista de roles
        $admin = Role::create(['name' => 'admin']);
        $user = Role::create(['name' => 'user']);


        $admin->givePermissionTo(
            [
                'admin',
            ]
        );
        $user->givePermissionTo(
            [
                'user',
            ]
        );

        $superAdminUser= User::create([
            'name' => 'ADMIN',
            'email' => 'admin@obispado.es',
            'password' => Hash::make('Secretos'),
            'profile_photo_path'=>'assets/img/avatar/avatar.jpg'
        ]);
        $canciller= User::create([
            'name' => 'Canciller',
            'email' => 'canciller@obispado.es',
            'password' => Hash::make('Canciller'),
            'profile_photo_path'=>'assets/img/avatar/avatar.jpg'
        ]);
        $cristina= User::create([
            'name' => 'Cristina',
            'email' => 'cristina@obispado.es',
            'password' => Hash::make('123'),
            'profile_photo_path'=>'assets/img/avatar/avatar.jpg'
        ]);
        $economo= User::create([
            'name' => 'Economo',
            'email' => 'economo@obispado.es',
            'password' => Hash::make('17571757'),
            'profile_photo_path'=>'assets/img/avatar/avatar.jpg'
        ]);
        $marian= User::create([
            'name' => 'Marian',
            'email' => 'marian@obispado.es',
            'password' => Hash::make('marmupe'),
            'profile_photo_path'=>'assets/img/avatar/avatar.jpg'
        ]);
        $marilo= User::create([
            'name' => 'Marilo',
            'email' => 'marilo@obispado.es',
            'password' => Hash::make('marilo'),
            'profile_photo_path'=>'assets/img/avatar/avatar.jpg'
        ]);
        $miguel= User::create([
            'name' => 'Sec.Obispo',
            'email' => 'miguel@obispado.es',
            'password' => Hash::make('miguel'),
            'profile_photo_path'=>'assets/img/avatar/avatar.jpg'
        ]);
        $vcanciller= User::create([
            'name' => 'vcanciller',
            'email' => 'vcanciller@obispado.es',
            'password' => Hash::make('vcanciller'),
            'profile_photo_path'=>'assets/img/avatar/avatar.jpg'
        ]);
        $vgeneral= User::create([
            'name' => 'Vicario General',
            'email' => 'vgeneral@obispado.es',
            'password' => Hash::make('VGeneral'),
            'profile_photo_path'=>'assets/img/avatar/avatar.jpg'
        ]);


        $superAdminUser->assignRole($admin);
        $canciller->assignRole($user);
        $cristina->assignRole($user);
        $economo->assignRole($user);
        $marian->assignRole($user);
        $marilo->assignRole($user);
        $miguel->assignRole($user);
        $vcanciller->assignRole($user);
        $vgeneral->assignRole($user);
    }
}
