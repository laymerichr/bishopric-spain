<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use App\Models\Admin\Rating;
use Illuminate\Validation\Rule;

class UpdateRatingRequest extends FormRequest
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
            'name.*' => ['unique_translation:ratings,name,'.$this->id.',null,deleted_at,NULL'],
           // 'default' => ['unique:ratings,default,' . $this->id],
        ];
    }
}
