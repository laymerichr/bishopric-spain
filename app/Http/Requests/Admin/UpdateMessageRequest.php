<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use App\Models\Admin\Message;
use Illuminate\Validation\Rule;

class UpdateMessageRequest extends FormRequest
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
            'remit' => ['required'],
            'remit_email' => ['required','email','max:255','regex:/\S+@\S+\.\S+/'],
            'text.*' => [
                'unique_translation:messages,text,'.$this->id.',null,deleted_at,NULL',
            ],
            'subject.*' => [
                'unique_translation:messages,subject,'.$this->id.',null,deleted_at,NULL',
            ],
            'usage' => [
                'required', 'max:255',
                Rule::unique('messages')
                    ->ignore( $this->id,'id')

            ],
        ];
    }
}
