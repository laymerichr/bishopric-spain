<?php

namespace App\Http\Requests\Admin;

use App\Models\Admin\Orinstance;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CreateOrinstanceRequest extends FormRequest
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
                'unique:orinstances,value,null,null,deleted_at,NULL,rinstance_id,'.$this->get('rinstance_id'),
            ],
            'label.*' => [
                'unique_translation:orinstances,label,null,null,deleted_at,NULL,rinstance_id,'.$this->get('rinstance_id'),
                'unique_translation:orinstances,label,null,null,deleted_at,NULL,value,'.$this->get('value').',rinstance_id,'.$this->get('rinstance_id'),
            ]
        ];
        /*$valueMax=Orinstance::orderBy('value','desc')
            ->where('rinstance_id',$this->get('rinstance_id'))
            ->value('value');
        if($valueMax) {
            $field=$valueMax+1;
            $rules=[
                'value' => [
                    'unique:orinstances,value,null,null,rinstance_id,'.$this->get('rinstance_id'),
                    'size:'.$field,
                    'integer'
                ],
                'label.*' => [
                    'unique_translation:orinstances,label,null,null,rinstance_id,'.$this->get('rinstance_id'),
                    'unique_translation:orinstances,label,null,null,value,'.$this->get('value').',rinstance_id,'.$this->get('rinstance_id'),
                ]
            ];
        }*/

        return  $rules;

    }
}
