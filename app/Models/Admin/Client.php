<?php

namespace App\Models\Admin;

use App\Models\User;
use Spatie\Translatable\HasTranslations;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Notifications\Notifiable;
use OwenIt\Auditing\Contracts\Auditable;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * Class Client
 * @package App\Models
 * @version July 18, 2021, 2:07 pm UTC
 *
 */
class Client extends Model implements Auditable
{
    use Notifiable;
    use HasTranslations;
    use \OwenIt\Auditing\Auditable;
    use SoftDeletes;

    public $table = 'clients';

    protected $dates = ['deleted_at'];

    public $translatable = ['description'];
    protected $guarded = [];

    public $fillable = [
     'name','description','image','active','power','user_id'
    ];

    /**
     * The attributes that should be casted to native types.
     *
     * @var array
     */
    protected $casts = [

    ];

    /**
     * Attributes to include in the Audit.
     *
     * @var array
     */
    protected $auditInclude = [
        'name',
        'description',
        'deleted_at'
    ];
    /**
     * Audit threshold.
     *
     * @var int
     */
    protected $auditThreshold = 10;

    /**
     * getImageAttribute($image)
     * @param $image
     * @return string
     */
    public function getImageAttribute($image)
    {
        if($image == null)
            return '/assets/img/client/avatar.jpg';
        else
        { if(file_exists('storage/'.$image))
            return $image;
        else
            return '/assets/img/client/avatar.jpg';}

    }

    /**
     * getNameAttribute($valor)
     * @param $valor
     * @return string
     */
    public function getNameAttribute($valor)
    {
        return ucwords($valor);
    }

    /**
     *  user()
     * @return \Illuminate\Database\Eloquent\Relations\BelongsTo
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * rinstances()
     * @return \Illuminate\Database\Eloquent\Relations\HasMany
     */
    public function rinstances()
    {
        return $this->hasMany(Rinstance::class);
    }
    /**
     * inform()
     * @return \Illuminate\Database\Eloquent\Relations\HasOne
     */
    public function inform()
    {
        return $this->hasOne(Inform::class);
    }

    /**
     * participants()
     * @return \Illuminate\Database\Eloquent\Relations\HasMany
     */
    public function participants()
    {
        return $this->hasMany(Participant::class);
    }

    /**
     * pinstances()
     * @return \Illuminate\Database\Eloquent\Relations\HasMany
     */
    public function pinstances()
    {
        return $this->hasMany(Pinstance::class);
    }

    /**
     *  emailServer()
     * @return \Illuminate\Database\Eloquent\Relations\HasOne
     */
    public function emailServer()
    {
        return $this->hasOne(EmailServer::class);
    }
}
