<?php

namespace App\Models\Admin;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class NomRemitente extends Model
{
    use HasFactory;

    public $table = 'nom_remitente';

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
