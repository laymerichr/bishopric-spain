<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use App\Models\Language;
use Illuminate\Validation\Rule;

/**
 * Class UpdateLanguageRequest
 * @package App\Http\Requests\Admin
 */
class UpdateLanguageRequest extends FormRequest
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
                'regex:/^[\pL\s\-]+$/u',
                Rule::unique('languages')
                    ->ignore( $this->id,'id')
                    ->where('deleted_at', null),
            ],
            'description' => [
                Rule::unique('languages')
                    ->ignore( $this->id,'id')
                    ->where('deleted_at', null),
            ],
        ];
    }
}
