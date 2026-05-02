<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use App\Models\Language;
use Illuminate\Validation\Rule;

/**
 * Class CreateLanguageRequest
 * @package App\Http\Requests\Admin
 */
class CreateLanguageRequest extends FormRequest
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
        return   $rules = [
            'code' => [
                'required',
                'regex:/^[\pL\s\-]+$/u',
                Rule::unique('languages')
                ->where('deleted_at', null),
            ],
            'description' => [
                'required',
                Rule::unique('languages')
                    ->where('deleted_at', null),
            ],
        ];
    }
}
