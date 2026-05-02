<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use App\Models\Admin\ConfigGeneral;

class UpdateConfigGeneralRequest extends FormRequest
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
            'client_instructions' =>  ['required'],
            'user_instructions' =>  ['required'],
            'indicators_per_page' => ['required','numeric'],
        ];
    }
}
