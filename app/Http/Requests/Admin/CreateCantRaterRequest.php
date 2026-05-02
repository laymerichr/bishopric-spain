<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use App\Models\Admin\Message;
use Illuminate\Validation\Rule;

class CreateCantRaterRequest extends FormRequest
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
            'max' => ['required','integer'],
            'min' => ['required','integer'],
            'rater_role_id' => [
                'required',
                Rule::unique('cant_raters')->where('pinstance_id', request('pinstance_id'))
                ->where('deleted_at', null)
            ],
            'pinstance_id' => [
                'required',
                Rule::unique('cant_raters')->where('rater_role_id', request('rater_role_id'))
                    ->where('deleted_at', null)
            ],
        ];
    }

    public function messages()
    {
        return [
            'max.required' => 'El campo max es obligatorio',
            'max.integer' => 'El campo max debe ser un número entero',
            'min.required' => 'El campo min es obligatorio',
            'min.integer' => 'El campo min debe ser un número entero',
        ];
    }
}
