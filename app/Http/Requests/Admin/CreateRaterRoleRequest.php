<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class CreateRaterRoleRequest extends FormRequest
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
            'default' => ['unique:rater_roles'],
            'name.*' => ['unique_translation:rater_roles,name,null,null,deleted_at,NULL'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.*.unique_translation' => 'Nombre en uso',
        ];
    }
}
