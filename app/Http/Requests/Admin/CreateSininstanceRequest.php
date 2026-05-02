<?php

namespace App\Http\Requests\Admin;

use CodeZero\UniqueTranslation\UniqueTranslationRule;
use Illuminate\Foundation\Http\FormRequest;
use App\Models\Admin\IndicatorScale;
use Illuminate\Validation\Rule;

class CreateSininstanceRequest extends FormRequest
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
            'name.*' => [
                'unique_translation:sininstances,name,null,null,deleted_at,NULL,pinstance_id,'.$this->pinstance_id
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'name.*.unique_translation' => 'Nombre en uso.',
        ];
    }
}
