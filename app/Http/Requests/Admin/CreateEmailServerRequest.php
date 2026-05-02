<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use App\Models\Admin\EmailServer;

class CreateEmailServerRequest extends FormRequest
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
            'default_email' =>  ['required','email','regex:/\S+@\S+\.\S+/'],
            'default_name' =>  ['required'],
            'email_login' => ['required','email','regex:/\S+@\S+\.\S+/'],
            'smtp_server' => ['required'],
            'smtp_port' => ['required'],
            'login_type' => ['required'],
            'security' => ['required'],
        ];
    }
}
