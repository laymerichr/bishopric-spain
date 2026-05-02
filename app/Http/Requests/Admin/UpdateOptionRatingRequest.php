<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use App\Models\Admin\OptionRating;

class UpdateOptionRatingRequest extends FormRequest
{

    /**
     * Determine if the user is authorized to make this request.
     *
     * @return bool
     */
    public function authorize()
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array
     */
    public function rules()
    {
        /*$valueMax=OptionRating::orderBy('value','desc')
            ->where('rating_id',$this->get('rating_id'))
            ->where('id','!=',$this->id)
            ->value('value');*/
        return   $rules=[
            'value' => [
                'unique:option_ratings,value,'.$this->id.',id,rating_id,'.$this->get('rating_id'),
               // 'size:'.($valueMax + 1),
                'integer'
            ],
            'label.*' => [
                        'unique_translation:option_ratings,label,'.$this->id.',null,value,'.$this->get('value').',rating_id,'.$this->get('rating_id'),
                        'unique_translation:option_ratings,label,'.$this->id.',null,rating_id,'.$this->get('rating_id'),
            ]
        ];
    }
}
