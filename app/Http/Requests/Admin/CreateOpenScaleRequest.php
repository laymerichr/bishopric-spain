<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use App\Models\Admin\OpenScale;
use Illuminate\Validation\Rule;

class CreateOpenScaleRequest extends FormRequest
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
            'question.*' => [
                'unique_translation:open_scales,question,null,null,deleted_at,NULL'
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'name.*.unique_translation' => 'Pregunta en uso',
        ];
    }
}
