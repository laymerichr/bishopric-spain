<?php

namespace App\Http\Requests\Admin;

use CodeZero\UniqueTranslation\UniqueTranslationRule;
use Illuminate\Foundation\Http\FormRequest;
use App\Models\Admin\Group;
use Illuminate\Validation\Rule;

class UpdateGroupRequest extends FormRequest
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
        return   $rules=[
             'color' => [
                'required',
                Rule::unique('groups')
                    ->ignore( $this->id,'id')
                ],
            'name.*'=>['unique_translation:groups,name,'.$this->id.',null'],
        ];
    }
}
