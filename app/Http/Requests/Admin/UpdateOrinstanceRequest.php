<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use App\Models\Admin\Orinstance;

class UpdateOrinstanceRequest extends FormRequest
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
        /*$valueMax=Orinstance::orderBy('value','desc')
            ->where('rinstance_id',$this->get('rinstance_id'))
            ->where('id','!=',$this->id)
            ->value('value');*/
        return   $rules=[
            'value' => [
                'unique:orinstances,value,'.$this->id.',id,rinstance_id,'.$this->get('rinstance_id'),
              //  'size:'.($valueMax + 1),
                'integer'
            ],
            'label.*' => [
                        'unique_translation:orinstances,label,'.$this->id.',null,value,'.$this->get('value').',rinstance_id,'.$this->get('rinstance_id'),
                        'unique_translation:orinstances,label,'.$this->id.',null,rinstance_id,'.$this->get('rinstance_id'),
            ]
        ];
    }
}
