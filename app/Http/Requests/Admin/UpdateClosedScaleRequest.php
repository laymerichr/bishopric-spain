<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use App\Models\Admin\ClosedScale;
use Illuminate\Validation\Rule;

class UpdateClosedScaleRequest extends FormRequest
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
            'name.*'=>'unique_translation:closed_scales,name,'.$this->id.',null,deleted_at,NULL',
        ];
    }

    public function messages(): array
    {
        return [
            'name.*.unique_translation' => 'Nombre en uso',
        ];
    }
}
