<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use App\Models\Admin\OptionRating;
use Illuminate\Validation\Rule;

class CreateOptionRatingRequest extends FormRequest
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
        $field=0;
        $rules=[
            'value' => [
                'unique:option_ratings,value,null,null,deleted_at,NULL,rating_id,'.$this->get('rating_id'),
            ],
            'label.*' => [
                'unique_translation:option_ratings,label,null,null,deleted_at,NULL,rating_id,'.$this->get('rating_id'),
                'unique_translation:option_ratings,label,null,null,deleted_at,NULL,value,'.$this->get('value').',rating_id,'.$this->get('rating_id'),
            ]
        ];
        /*$valueMax=OptionRating::orderBy('value','desc')
            ->where('rating_id',$this->get('rating_id'))
            ->value('value');
        if($valueMax) {
            $field=$valueMax+1;
            $rules=[
                'value' => [
                    'unique:option_ratings,value,null,null,rating_id,'.$this->get('rating_id'),
                    'size:'.$field,
                    'integer'
                ],
                'label.*' => [
                    'unique_translation:option_ratings,label,null,null,rating_id,'.$this->get('rating_id'),
                    'unique_translation:option_ratings,label,null,null,value,'.$this->get('value').',rating_id,'.$this->get('rating_id'),
                ]
            ];
        }*/

        return  $rules;

    }
}
