<?php

namespace App\Models\Admin;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class NomTipoDocumento extends Model
{
    use HasFactory;

    public $table = 'nom_tipo_documento';

    public $fillable = [
        'nombre','slug'
    ];

    /**
     * The attributes that should be casted to native types.
     *
     * @var array
     */
    protected $casts = [

    ];
}
