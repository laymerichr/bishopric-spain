<?php

namespace Database\Seeders;

use App\Models\Admin\NomTipoDocumento;
use Illuminate\Database\Seeder;

class FillNomTipoDocumento extends Seeder
{
    /**
     * Run the database seeds.
     *
     * @return void
     */
    public function run()
    {
      //  NomTipoDocumento::all()->delete();

        $data = [
            [
                'nombre' => 'Certificado',
                'slug' => 'certificado'
            ],
            [
                'nombre' => 'Expediente',
                'slug' => 'expediente'
            ],
            [
                'nombre' => 'Decreto',
                'slug' => 'decreto'
            ],
            [
                'nombre' => 'Nombramiento',
                'slug' => 'nombramiento'
            ],
            [
                'nombre' => 'Autorización',
                'slug' => 'autorizacion'
            ],
            [
                'nombre' => 'Solicitud',
                'slug' => 'solicitud'
            ],
            [
                'nombre' => 'Notificación',
                'slug' => 'notificacion'
            ],
            [
                'nombre' => 'Oficios',
                'slug' => 'oficios'
            ],
            [
                'nombre' => 'Actas',
                'slug' => 'actas'
            ],
            [
                'nombre' => 'Otro',
                'slug' => 'otro'
            ],
        ];

        foreach ($data as $dat)
        {
           $nomTipoDocumento = NomTipoDocumento::create(
                [
                    'nombre' => $dat['nombre'],
                    'slug' => $dat['slug']
                ]
            );
        }
    }
}
