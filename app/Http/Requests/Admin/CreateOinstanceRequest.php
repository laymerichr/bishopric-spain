<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use App\Models\Admin\OpenScale;
use Illuminate\Validation\Rule;

class CreateOinstanceRequest extends FormRequest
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
                'unique_translation:oinstances,question,null,null,deleted_at,NULL,pinstance_id,'.$this->pinstance_id
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'question.*.unique_translation' => 'Pregunta en uso.',
        ];
    }
}
