<?php

namespace Database\Seeders;

use App\Models\Admin\NomRemitente;
use Illuminate\Database\Seeder;

class FillNomRemitente extends Seeder
{
    /**
     * Run the database seeds.
     *
     * @return void
     */
    public function run()
    {
       // NomRemitente::all()->delete();

        $data = [
            [
                'nombre' => 'Obispo (O)',
                'slug' => 'o'
            ],
            [
                'nombre' => 'Vicario General (VG)',
                'slug' => 'vg'
            ],
            [
                'nombre' => 'Secretario General (SG)',
                'slug' => 'sg'
            ],
            [
                'nombre' => 'Ecónomo Diocesano (ED)',
                'slug' => 'ed'
            ],
            [
                'nombre' => 'Vicario Judicial',
                'slug' => 'vj'
            ],
            [
                'nombre' => 'Fiscal General (FG)',
                'slug' => 'fg'
            ],
            [
                'nombre' => 'Delegación de Educación (DE)',
                'slug' => 'de'
            ],
            [
                'nombre' => 'Delegación de Laícos (DL)',
                'slug' => 'dl'
            ],
        ];

        foreach ($data as $dat)
        {
            $nomRemitente = NomRemitente::create(
                [
                    'nombre' => $dat['nombre'],
                    'slug' => $dat['slug']
                ]
            );
        }
    }
}
