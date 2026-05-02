<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use App\Models\Admin\Rinstance;
use Illuminate\Validation\Rule;

class UpdateRinstanceRequest extends FormRequest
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
            'name.*' => ['unique_translation:rinstances,name,'.$this->id.',null,deleted_at,NULL,client_id,'.$this->client_id],
           // 'default' => ['unique:rinstances,default,' . $this->id],
        ];
    }
}
