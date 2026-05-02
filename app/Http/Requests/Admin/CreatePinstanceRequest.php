<?php

namespace App\Http\Requests\Admin;

use CodeZero\UniqueTranslation\UniqueTranslationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CreatePinstanceRequest extends FormRequest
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
        return [
            'description' => ['required'],
            'name.*' => [
                'unique_translation:pinstances,name,null,null,client_id,'.$this->client_id,
            ],
            /*'name.*' => UniqueTranslationRule::for('pinstances')
                ->where('client_id', $this->client_id),*/
            'law' => [
                'required',  'max:255',
            ],
            'rinstance_id' => [
                'required',
            ],
            'date_start'=>[
                'required'
            ],
            'date_end'=>[
                'required'
            ]
        ];
    }

    public function messages(): array
    {
        return [
            'name.*.unique_translation' => 'Nombre en uso para este Cliente',
        ];
    }
}
