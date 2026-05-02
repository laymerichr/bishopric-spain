<?php

namespace App\Http\Requests\Admin;

use CodeZero\UniqueTranslation\UniqueTranslationRule;
use Illuminate\Foundation\Http\FormRequest;
use App\Models\Admin\Rinstance;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Unique;

class CreateRinstanceRequest extends FormRequest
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
           // 'default' => ['unique:rinstances'],
           'name.*' => ['unique_translation:rinstances,name,null,null,deleted_at,NULL,client_id,'.$this->client_id],

        ];
    }
}
